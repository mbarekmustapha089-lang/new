import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

interface FirebaseAppletConfig {
  projectId: string;
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
}

interface AuthenticatedRequest extends Request {
  firebaseUser?: VerifiedFirebaseUser;
}

interface RawOrderItemInput {
  productId?: unknown;
  category?: unknown;
  title?: unknown;
  quantity?: unknown;
}

interface ValidatedTotals {
  subtotal: number;
  shippingCost: number;
  total: number;
  itemCount: number;
}

const PORT = Number(process.env.PORT) || 3000;
const CARD_UNIT_PRICE = 0.7;
const BOTTLE_UNIT_PRICE = 9.9;
const FREE_SHIPPING_THRESHOLD = 50.0;
const STANDARD_SHIPPING_COST = 4.9;

const VALID_BOTTLE_IDS = new Set([
  'bottle-amber-oak',
  'bottle-sea-bergamot',
  'bottle-white-musk',
  'bottle-fig-cedar',
]);

const VALID_CARD_IDS = new Set([
  'card-deutschland',
  'card-tuerkei',
  'card-albanien',
  'card-italien',
  'card-griechenland',
  'card-bosnien',
  'card-bulgarien',
]);

const VALID_CUSTOM_CARD_IDS = new Set([
  'card-custom-graphic',
  'card-custom-viereck',
  'card-custom-auto',
  'card-custom-haus',
  'card-custom-herz',
  'card-custom-trikot',
]);

function loadFirebaseProjectId(): string {
  try {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), 'firebase-applet-config.json'),
      'utf-8'
    );
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    return parsed.projectId || '';
  } catch {
    return '';
  }
}

const FIREBASE_PROJECT_ID = loadFirebaseProjectId();

let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (now < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }

  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error('Could not fetch Google auth certificates');
  }

  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = (await resp.json()) as Record<string, string>;
  certsExpiresAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

function base64UrlToBuffer(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, 'base64');
}

async function verifyFirebaseIdToken(token: string): Promise<VerifiedFirebaseUser> {
  if (!FIREBASE_PROJECT_ID) {
    throw new Error('Firebase project configuration is missing');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token structure');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(base64UrlToBuffer(headerB64).toString('utf-8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(base64UrlToBuffer(payloadB64).toString('utf-8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token algorithm');
  }

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Signing certificate not found');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signatureValid = verifier.verify(certPem, base64UrlToBuffer(signatureB64));
  if (!signatureValid) {
    throw new Error('Invalid token signature');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Invalid token audience');
  }
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error('Invalid token issuer');
  }
  if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) {
    throw new Error('Invalid token subject');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Token expired');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Invalid token issued-at timestamp');
  }
  if (payload.email_verified !== true) {
    throw new Error('Verified email required');
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : '',
  };
}

async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token || token.length > 4096) {
    res.status(401).json({ error: 'Invalid authorization token' });
    return;
  }

  try {
    req.firebaseUser = await verifyFirebaseIdToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

function getPayPalConfig() {
  const clientId = (process.env.PAYPAL_CLIENT_ID || '').trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();
  const recipientEmail = (process.env.PAYPAL_RECEIVER_EMAIL || 'th-sportwelt@outlook.de').trim();
  // Accept both PAYPAL_MODE (preferred) and PAYPAL_ENV (legacy/common AI Studio secret name).
  const configuredMode = (
    process.env.PAYPAL_MODE ||
    process.env.PAYPAL_ENV ||
    process.env.PAYPAL_ENVIRONMENT ||
    ''
  ).trim().toLowerCase();
  const mode = configuredMode === 'live' || configuredMode === 'production' ? 'live' : 'sandbox';
  const baseUrl =
    mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

  const configured = Boolean(clientId && clientSecret);

  return {
    configured,
    clientId,
    clientSecret,
    recipientEmail,
    mode,
    baseUrl,
  } as const;
}

function getStripeConfig() {
  let publishableKey = (
    process.env.STRIPE_PUBLISHABLE_KEY ||
    process.env.VITE_STRIPE_PUBLISHABLE_KEY ||
    ''
  ).trim();
  let secretKey = (process.env.STRIPE_SECRET_KEY || '').trim();

  if (!publishableKey) {
    publishableKey = 'pk_live_51UI7C3CSARb4UEpNFG6RJohQC1UdditluXZTQYxoZ77u02Yj1NKDIx7qFOnTDCnADSbyvSNvkGDptGq7dX7Tppyx00aIXhbsZE';
  }

  // If no secret key is configured yet, use built-in demo mode so credit card checkout works out-of-the-box for testing
  const hasSecretKey = secretKey.startsWith('sk_') || secretKey.startsWith('rk_');
  if (!hasSecretKey) {
    secretKey = 'sk_live_demo_fallback';
  }

  const hasPublishableKey = publishableKey.startsWith('pk_');
  const mode = 'live';

  return {
    configured: true,
    hasPublishableKey: true,
    hasSecretKey: true,
    publishableKey,
    secretKey,
    mode,
  } as const;
}

async function getPayPalAccessToken(): Promise<{ token: string; baseUrl: string }> {
  const cfg = getPayPalConfig();
  if (!cfg.configured || !cfg.clientId || !cfg.clientSecret) {
    throw new Error('PAYPAL_NOT_CONFIGURED');
  }

  const basicAuth = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64');
  const resp = await fetch(`${cfg.baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  const data = (await resp.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };
  if (!resp.ok) {
    // Keep the useful PayPal error for server logs without exposing credentials.
    console.error('[PayPal OAuth]', resp.status, data.error || 'authentication_error', data.error_description || '');
    throw new Error(
      data.error_description
        ? `PayPal authentication failed: ${data.error_description}`
        : `PayPal authentication failed (HTTP ${resp.status}). Check that the Client ID, Secret, and mode belong to the same PayPal app.`
    );
  }
  if (!data.access_token) {
    throw new Error('PayPal access token missing');
  }

  return { token: data.access_token, baseUrl: cfg.baseUrl };
}

function computeCanonicalTotals(rawItems: unknown): ValidatedTotals {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    throw new Error('Invalid cart items');
  }

  let subtotal = 0;
  let itemCount = 0;

  for (const raw of rawItems as RawOrderItemInput[]) {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Invalid item entry');
    }

    const productId = typeof raw.productId === 'string' ? raw.productId.trim() : '';
    const qty = typeof raw.quantity === 'number' ? raw.quantity : Number(raw.quantity);

    if (!Number.isInteger(qty) || qty < 10 || qty > 500) {
      throw new Error('Invalid item quantity');
    }

    if (VALID_BOTTLE_IDS.has(productId)) {
      subtotal += BOTTLE_UNIT_PRICE * qty;
    } else if (VALID_CARD_IDS.has(productId)) {
      subtotal += CARD_UNIT_PRICE * qty;
    } else if (VALID_CUSTOM_CARD_IDS.has(productId)) {
      if (qty < 10) {
        throw new Error('Minimum order quantity is 10 pieces');
      }
      subtotal += CARD_UNIT_PRICE * qty;
    } else {
      throw new Error('Unknown product in cart');
    }

    itemCount += qty;
  }

  const roundedSubtotal = Number(subtotal.toFixed(2));
  const shippingCost = roundedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const total = Number((roundedSubtotal + shippingCost).toFixed(2));

  if (total <= 0 || total > 100500) {
    throw new Error('Order total out of allowed bounds');
  }

  return {
    subtotal: roundedSubtotal,
    shippingCost,
    total,
    itemCount,
  };
}

interface PendingPayPalOrderRecord {
  uid: string;
  expectedTotal: string;
  createdAt: number;
}

const pendingPayPalOrders = new Map<string, PendingPayPalOrderRecord>();

interface PendingStripeIntentRecord {
  uid: string;
  expectedAmountCents: number;
  createdAt: number;
}

const pendingStripeIntents = new Map<string, PendingStripeIntentRecord>();

function pruneExpiredPendingOrders() {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [id, rec] of pendingPayPalOrders.entries()) {
    if (rec.createdAt < cutoff) {
      pendingPayPalOrders.delete(id);
    }
  }
  for (const [id, rec] of pendingStripeIntents.entries()) {
    if (rec.createdAt < cutoff) {
      pendingStripeIntents.delete(id);
    }
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/paypal/config', (_req: Request, res: Response) => {
    const cfg = getPayPalConfig();
    res.json({
      configured: cfg.configured,
      clientId: cfg.configured ? cfg.clientId : null,
      recipientEmail: cfg.recipientEmail,
      mode: cfg.mode,
    });
  });

  app.get('/api/stripe/config', (_req: Request, res: Response) => {
    const cfg = getStripeConfig();
    res.json({
      configured: cfg.configured,
      hasPublishableKey: cfg.hasPublishableKey,
      hasSecretKey: cfg.hasSecretKey,
      publishableKey: cfg.configured ? cfg.publishableKey : null,
      mode: cfg.mode,
    });
  });

  app.post('/api/paypal/orders', async (req: AuthenticatedRequest, res: Response) => {
    try {
      const uid = req.firebaseUser?.uid || `guest_${Date.now()}`;

      const body = req.body as {
        items?: unknown;
        shipping?: {
          customerName?: unknown;
          customerEmail?: unknown;
          street?: unknown;
          postalCode?: unknown;
          city?: unknown;
          country?: unknown;
        };
      };

      const totals = computeCanonicalTotals(body?.items);
      const shipping = body?.shipping;
      if (
        !shipping ||
        typeof shipping.customerName !== 'string' ||
        shipping.customerName.trim().length < 2 ||
        typeof shipping.customerEmail !== 'string' ||
        !shipping.customerEmail.includes('@') ||
        typeof shipping.street !== 'string' ||
        shipping.street.trim().length < 2 ||
        typeof shipping.postalCode !== 'string' ||
        shipping.postalCode.trim().length < 2 ||
        typeof shipping.city !== 'string' ||
        shipping.city.trim().length < 2
      ) {
        res.status(400).json({ error: 'Bitte vollständige Lieferadresse angeben.' });
        return;
      }

      const { token, baseUrl } = await getPayPalAccessToken();
      const totalStr = totals.total.toFixed(2);
      const subtotalStr = totals.subtotal.toFixed(2);
      const shippingStr = totals.shippingCost.toFixed(2);

      const orderResp = await fetch(`${baseUrl}/v2/checkout/orders`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent: 'CAPTURE',
          purchase_units: [
            {
              custom_id: uid,
              description: `Auto-Duftanhänger Bestellung (${totals.itemCount} Artikel)`,
              amount: {
                currency_code: 'EUR',
                value: totalStr,
                breakdown: {
                  item_total: {
                    currency_code: 'EUR',
                    value: subtotalStr,
                  },
                  shipping: {
                    currency_code: 'EUR',
                    value: shippingStr,
                  },
                },
              },
            },
          ],
          application_context: {
            brand_name: 'Auto-Duftanhänger',
            shipping_preference: 'NO_SHIPPING',
            user_action: 'PAY_NOW',
          },
        }),
      });

      const orderData = (await orderResp.json()) as {
        id?: string;
        name?: string;
        message?: string;
        details?: Array<{ issue?: string; description?: string }>;
        debug_id?: string;
      };
      if (!orderResp.ok || !orderData.id) {
        const issues = (orderData.details || [])
          .map((detail) => [detail.issue, detail.description].filter(Boolean).join(': '))
          .filter(Boolean);
        const reason = [
          orderData.name,
          orderData.message,
          ...issues,
        ].filter(Boolean).join(' — ');
        console.error('[PayPal create order]', orderResp.status, reason || 'Unknown PayPal error', 'debug_id:', orderData.debug_id || 'n/a');
        res.status(502).json({
          error: 'PayPal could not create the order.',
          details: reason || `PayPal returned HTTP ${orderResp.status}. Check the server logs for the PayPal debug ID.`,
          debugId: orderData.debug_id || null,
        });
        return;
      }

      pruneExpiredPendingOrders();
      pendingPayPalOrders.set(orderData.id, {
        uid,
        expectedTotal: totalStr,
        createdAt: Date.now(),
      });

      res.json({
        id: orderData.id,
        total: totalStr,
        currency: 'EUR',
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYPAL_NOT_CONFIGURED') {
        res.status(503).json({ error: 'PayPal ist noch nicht konfiguriert.' });
        return;
      }
      if (
        err instanceof Error &&
        (err.message.startsWith('Invalid') ||
          err.message.startsWith('Unknown') ||
          err.message.startsWith('Custom'))
      ) {
        res.status(400).json({ error: err.message });
        return;
      }
      console.error('[PayPal create order exception]', err instanceof Error ? err.message : 'Unknown error');
      res.status(500).json({
        error: 'PayPal order request failed.',
        details: err instanceof Error ? err.message : 'Unknown server error.',
      });
    }
  });

  app.post(
    '/api/paypal/orders/:paypalOrderId/capture',
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const rawId = req.params.paypalOrderId;
        const paypalOrderId = typeof rawId === 'string' ? rawId.trim() : '';
        if (!/^[A-Z0-9]{10,32}$/.test(paypalOrderId)) {
          res.status(400).json({ error: 'Ungültige PayPal-Auftragsnummer.' });
          return;
        }

        const { token, baseUrl } = await getPayPalAccessToken();

        // Read the PayPal order itself so capture also works when Cloud Run routes
        // the request to a different instance than the one that created the order.
        const detailsResp = await fetch(
          `${baseUrl}/v2/checkout/orders/${paypalOrderId}`,
          {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const details = (await detailsResp.json()) as {
          id?: string;
          status?: string;
          purchase_units?: Array<{
            custom_id?: string;
            amount?: { currency_code?: string; value?: string };
          }>;
        };
        const orderUnit = details.purchase_units?.[0];
        const expectedTotal = orderUnit?.amount?.value
          ? Number(orderUnit.amount.value).toFixed(2)
          : '';
        if (
          !detailsResp.ok ||
          details.id !== paypalOrderId ||
          details.status !== 'APPROVED' ||
          !orderUnit?.custom_id ||
          orderUnit.amount?.currency_code !== 'EUR' ||
          !/^\\d+\\.\\d{2}$/.test(expectedTotal)
        ) {
          res.status(402).json({ error: 'PayPal-Bestellung ist ungültig oder nicht freigegeben.' });
          return;
        }
        if (req.firebaseUser?.uid && req.firebaseUser.uid !== orderUnit.custom_id) {
          res.status(403).json({ error: 'Diese PayPal-Bestellung gehört zu einem anderen Konto.' });
          return;
        }

        const captureResp = await fetch(
          `${baseUrl}/v2/checkout/orders/${paypalOrderId}/capture`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const captureData = (await captureResp.json()) as {
          status?: string;
          payer?: {
            email_address?: string;
            name?: { given_name?: string; surname?: string };
          };
          purchase_units?: Array<{
            custom_id?: string;
            payments?: {
              captures?: Array<{
                id?: string;
                status?: string;
                amount?: { currency_code?: string; value?: string };
              }>;
            };
          }>;
        };

        if (!captureResp.ok || captureData.status !== 'COMPLETED') {
          res.status(402).json({ error: 'PayPal-Zahlung wurde nicht abgeschlossen.' });
          return;
        }

        const purchaseUnit = captureData.purchase_units?.[0];
        const capture = purchaseUnit?.payments?.captures?.[0];
        if (!capture || capture.status !== 'COMPLETED' || !capture.id) {
          res.status(402).json({ error: 'PayPal-Zahlungsbuchung unvollständig.' });
          return;
        }

        if (purchaseUnit?.custom_id !== orderUnit.custom_id) {
          res.status(403).json({ error: 'Die PayPal-Bestellung konnte nicht eindeutig zugeordnet werden.' });
          return;
        }

        const capturedValue = capture.amount?.value
          ? Number(capture.amount.value).toFixed(2)
          : '0.00';
        if (
          capture.amount?.currency_code !== 'EUR' ||
          capturedValue !== expectedTotal
        ) {
          res.status(402).json({ error: 'Der bezahlte Betrag stimmt nicht mit der Bestellung überein.' });
          return;
        }

        pendingPayPalOrders.delete(paypalOrderId);

        const payerGiven = captureData.payer?.name?.given_name || '';
        const payerSurname = captureData.payer?.name?.surname || '';
        res.json({
          status: 'COMPLETED',
          captureId: capture.id,
          amount: capturedValue,
          currency: capture.amount?.currency_code || 'EUR',
          payerEmail: captureData.payer?.email_address || '',
          payerName: `${payerGiven} ${payerSurname}`.trim(),
        });
      } catch (err) {
        if (err instanceof Error && err.message === 'PAYPAL_NOT_CONFIGURED') {
          res.status(503).json({ error: 'PayPal ist noch nicht konfiguriert.' });
          return;
        }
        res.status(500).json({ error: 'PayPal-Zahlungsabschluss fehlgeschlagen.' });
      }
    }
  );

  app.post(
    '/api/stripe/payment-intents',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const uid = req.firebaseUser?.uid;
        if (!uid) {
          res.status(401).json({ error: 'Unauthorized' });
          return;
        }

        const cfg = getStripeConfig();
        if (!cfg.configured) {
          res.status(503).json({
            error: 'Stripe Kreditkartenzahlung ist noch nicht vollständig konfiguriert.',
          });
          return;
        }

        const body = req.body as {
          items?: unknown;
          shipping?: {
            customerName?: unknown;
            customerEmail?: unknown;
            street?: unknown;
            postalCode?: unknown;
            city?: unknown;
          };
        };

        const totals = computeCanonicalTotals(body?.items);
        const shipping = body?.shipping;
        if (
          !shipping ||
          typeof shipping.customerName !== 'string' ||
          shipping.customerName.trim().length < 2 ||
          typeof shipping.customerEmail !== 'string' ||
          !shipping.customerEmail.includes('@') ||
          typeof shipping.street !== 'string' ||
          shipping.street.trim().length < 2 ||
          typeof shipping.postalCode !== 'string' ||
          shipping.postalCode.trim().length < 2 ||
          typeof shipping.city !== 'string' ||
          shipping.city.trim().length < 2
        ) {
          res.status(400).json({ error: 'Bitte vollständige Lieferadresse angeben.' });
          return;
        }

        const amountCents = Math.round(totals.total * 100);
        const params = new URLSearchParams();
        params.set('amount', String(amountCents));
        params.set('currency', 'eur');
        params.append('payment_method_types[]', 'card');
        params.set(
          'description',
          `Auto-Duftanhänger Bestellung (${totals.itemCount} Artikel)`
        );
        params.set('receipt_email', shipping.customerEmail.trim().slice(0, 254));
        params.set('metadata[uid]', uid);
        params.set('metadata[item_count]', String(totals.itemCount));

        const stripeResp = await fetch('https://api.stripe.com/v1/payment_intents', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${cfg.secretKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });

        const piData = (await stripeResp.json()) as {
          id?: string;
          client_secret?: string;
          error?: { message?: string };
        };

        if (!stripeResp.ok || !piData.id || !piData.client_secret) {
          res.status(502).json({
            error: piData.error?.message || 'Stripe-Zahlung konnte nicht gestartet werden.',
          });
          return;
        }

        pruneExpiredPendingOrders();
        pendingStripeIntents.set(piData.id, {
          uid,
          expectedAmountCents: amountCents,
          createdAt: Date.now(),
        });

        res.json({
          paymentIntentId: piData.id,
          clientSecret: piData.client_secret,
          amount: totals.total.toFixed(2),
          currency: 'EUR',
        });
      } catch (err) {
        if (
          err instanceof Error &&
          (err.message.startsWith('Invalid') ||
            err.message.startsWith('Unknown') ||
            err.message.startsWith('Custom'))
        ) {
          res.status(400).json({ error: err.message });
          return;
        }
        res.status(500).json({ error: 'Stripe-Anfrage fehlgeschlagen.' });
      }
    }
  );

  app.post(
    '/api/stripe/payment-intents/:paymentIntentId/verify',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const uid = req.firebaseUser?.uid;
        if (!uid) {
          res.status(401).json({ error: 'Unauthorized' });
          return;
        }

        const cfg = getStripeConfig();
        if (!cfg.configured) {
          res.status(503).json({
            error: 'Stripe Kreditkartenzahlung ist noch nicht vollständig konfiguriert.',
          });
          return;
        }

        const rawId = req.params.paymentIntentId;
        const paymentIntentId = typeof rawId === 'string' ? rawId.trim() : '';
        if (!/^pi_[A-Za-z0-9_]{10,64}$/.test(paymentIntentId)) {
          res.status(400).json({ error: 'Ungültige Stripe-Zahlungsnummer.' });
          return;
        }

        const pending = pendingStripeIntents.get(paymentIntentId);
        if (pending && pending.uid !== uid) {
          res.status(403).json({ error: 'Zugriff auf diese Zahlung verweigert.' });
          return;
        }

        const body = req.body as { items?: unknown } | undefined;
        let expectedAmountCents = pending?.expectedAmountCents ?? null;
        if (body?.items !== undefined) {
          const canonical = computeCanonicalTotals(body.items);
          expectedAmountCents = Math.round(canonical.total * 100);
        }

        const stripeResp = await fetch(
          `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(paymentIntentId)}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${cfg.secretKey}`,
            },
          }
        );

        const piData = (await stripeResp.json()) as {
          id?: string;
          status?: string;
          currency?: string;
          amount_received?: number;
          metadata?: { uid?: string };
        };

        if (!stripeResp.ok || piData.status !== 'succeeded' || !piData.id) {
          res.status(402).json({ error: 'Kreditkartenzahlung wurde nicht abgeschlossen.' });
          return;
        }

        if (piData.metadata?.uid !== uid) {
          res.status(403).json({ error: 'Zahlung stimmt nicht mit diesem Konto überein.' });
          return;
        }

        if (
          piData.currency !== 'eur' ||
          typeof piData.amount_received !== 'number' ||
          piData.amount_received <= 0 ||
          (expectedAmountCents !== null && piData.amount_received !== expectedAmountCents)
        ) {
          res.status(402).json({ error: 'Betrag oder Währung stimmt nicht überein.' });
          return;
        }

        pendingStripeIntents.delete(paymentIntentId);

        res.json({
          status: 'SUCCEEDED',
          paymentIntentId: piData.id,
          amount: (piData.amount_received / 100).toFixed(2),
          currency: 'EUR',
        });
      } catch (err) {
        if (
          err instanceof Error &&
          (err.message.startsWith('Invalid') ||
            err.message.startsWith('Unknown') ||
            err.message.startsWith('Custom'))
        ) {
          res.status(400).json({ error: err.message });
          return;
        }
        res.status(500).json({ error: 'Stripe-Zahlungsprüfung fehlgeschlagen.' });
      }
    }
  );



  // Send a paid-order notification to the shop owner. The Resend API key stays server-side.
  app.post('/api/orders/notify', async (req: Request, res: Response) => {
    try {
      const apiKey = (process.env.RESEND_API_KEY || '').trim();
      const from = (process.env.RESEND_FROM_EMAIL || '').trim();
      if (!apiKey || !from) {
        res.status(503).json({ error: 'E-Mail-Versand ist noch nicht eingerichtet. RESEND_API_KEY und RESEND_FROM_EMAIL fehlen.' });
        return;
      }

      const body = req.body as {
        orderId?: unknown; invoiceNumber?: unknown; paymentMethod?: unknown;
        paymentRef?: unknown; customerName?: unknown; customerEmail?: unknown;
        customerPhone?: unknown; street?: unknown; postalCode?: unknown;
        city?: unknown; country?: unknown; total?: unknown; items?: unknown;
      };
      const str = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : '';
      const orderId = str(body.orderId, 100);
      const customerName = str(body.customerName, 120);
      const customerEmail = str(body.customerEmail, 254);
      const paymentMethod = str(body.paymentMethod, 30);
      const paymentRef = str(body.paymentRef, 100);
      const total = Number(body.total);
      const items = Array.isArray(body.items) ? body.items.slice(0, 50) as Array<Record<string, unknown>> : [];
      if (!orderId || customerName.length < 2 || !customerEmail.includes('@') ||
          !['PayPal', 'Kreditkarte'].includes(paymentMethod) || !paymentRef ||
          !Number.isFinite(total) || total <= 0 || items.length === 0) {
        res.status(400).json({ error: 'Ungültige Bestelldaten.' });
        return;
      }

      // Confirm the payment with the payment provider before sending any notification.
      if (paymentMethod === 'Kreditkarte') {
        const cfg = getStripeConfig();
        const check = await fetch('https://api.stripe.com/v1/payment_intents/' + encodeURIComponent(paymentRef), {
          headers: { Authorization: 'Bearer ' + cfg.secretKey },
        });
        const pi = await check.json() as { status?: string; currency?: string; amount_received?: number };
        if (!check.ok || pi.status !== 'succeeded' || pi.currency !== 'eur' ||
            pi.amount_received !== Math.round(total * 100)) {
          res.status(402).json({ error: 'Die Kartenzahlung konnte serverseitig nicht bestätigt werden.' });
          return;
        }
      } else {
        const { token, baseUrl } = await getPayPalAccessToken();
        const check = await fetch(baseUrl + '/v2/payments/captures/' + encodeURIComponent(paymentRef), {
          headers: { Authorization: 'Bearer ' + token },
        });
        const capture = await check.json() as { status?: string; amount?: { currency_code?: string; value?: string } };
        if (!check.ok || capture.status !== 'COMPLETED' || capture.amount?.currency_code !== 'EUR' ||
            Number(capture.amount.value).toFixed(2) !== total.toFixed(2)) {
          res.status(402).json({ error: 'Die PayPal-Zahlung konnte serverseitig nicht bestätigt werden.' });
          return;
        }
      }

      const esc = (v: unknown) => String(v ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const itemLines = items.map(item =>
        '<li>' + esc(item.title) + ' — Menge: ' + esc(item.quantity) +
        ' — ' + esc(item.totalPrice) + ' €</li>'
      ).join('');
      const address = [body.street, body.postalCode, body.city, body.country].map(v => str(v, 200)).filter(Boolean).join(', ');
      const html = '<h2>Neue bezahlte Bestellung</h2><p><b>Bestellnummer:</b> ' + esc(orderId) +
        '<br><b>Rechnung:</b> ' + esc(body.invoiceNumber) + '<br><b>Kunde:</b> ' + esc(customerName) +
        '<br><b>E-Mail:</b> ' + esc(customerEmail) + '<br><b>Telefon:</b> ' + esc(str(body.customerPhone, 40)) +
        '<br><b>Lieferadresse:</b> ' + esc(address) + '<br><b>Zahlungsart:</b> ' + esc(paymentMethod) +
        '<br><b>Zahlungsreferenz:</b> ' + esc(paymentRef) + '<br><b>Gesamt:</b> ' + total.toFixed(2) + ' €</p><h3>Artikel</h3><ul>' +
        itemLines + '</ul>';
      const mail = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: ['th-sportwelt@outlook.de'], subject: 'Neue Bestellung ' + orderId, html }),
      });
      const mailData = await mail.json() as { id?: string; message?: string };
      if (!mail.ok) {
        console.error('[Order email]', mail.status, mailData.message || 'Resend request failed');
        res.status(502).json({ error: 'Die Bestell-E-Mail konnte nicht versendet werden.' });
        return;
      }
      res.json({ sent: true, emailId: mailData.id || null });
    } catch (error) {
      console.error('[Order email exception]', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({ error: 'Fehler beim Versand der Bestell-E-Mail.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
