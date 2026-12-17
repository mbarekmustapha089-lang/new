type OrderItem = { title?: unknown; quantity?: unknown; totalPrice?: unknown };

const json = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

type NetlifyEvent = { httpMethod: string; body: string | null };

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });

  try {
    const resendKey = (process.env.RESEND_API_KEY || "").trim();
    const from = (process.env.RESEND_FROM_EMAIL || "").trim();
    if (!resendKey || !from) {
      return json(503, { error: "E-Mail-Versand ist noch nicht eingerichtet. Bitte RESEND_API_KEY und RESEND_FROM_EMAIL in Netlify hinterlegen." });
    }

    const body = JSON.parse(event.body || "{}") as {
      orderId?: unknown; invoiceNumber?: unknown; paymentMethod?: unknown;
      paymentRef?: unknown; customerName?: unknown; customerEmail?: unknown;
      customerPhone?: unknown; street?: unknown; postalCode?: unknown;
      city?: unknown; country?: unknown; subtotal?: unknown; shippingCost?: unknown; vatAmount?: unknown; total?: unknown; items?: unknown;
    };
    const str = (v: unknown, max = 200) => typeof v === "string" ? v.trim().slice(0, max) : "";
    const orderId = str(body.orderId, 100);
    const invoiceNumber = str(body.invoiceNumber, 100);
    const customerName = str(body.customerName, 120);
    const customerEmail = str(body.customerEmail, 254);
    const paymentMethod = str(body.paymentMethod, 30);
    const paymentRef = str(body.paymentRef, 100);
    const subtotal = Number(body.subtotal);
    const shippingCost = Number(body.shippingCost);
    const vatAmount = Number(body.vatAmount);
    const total = Number(body.total);
    const items = Array.isArray(body.items) ? body.items.slice(0, 50) as OrderItem[] : [];

    if (!orderId || customerName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
        !["PayPal", "Kreditkarte"].includes(paymentMethod) || !paymentRef ||
        !Number.isFinite(total) || total <= 0 || !Number.isFinite(subtotal) || subtotal < 0 || !Number.isFinite(shippingCost) || shippingCost < 0 || !Number.isFinite(vatAmount) || vatAmount < 0 || items.length === 0) {
      return json(400, { error: "Ungültige Bestelldaten." });
    }

    // Only send confirmations after the payment provider confirms the payment.
    if (paymentMethod === "Kreditkarte") {
      const secret = (process.env.STRIPE_SECRET_KEY || "").trim();
      if (!/^(sk|rk)_(live|test)_/.test(secret)) return json(503, { error: "Stripe ist serverseitig nicht korrekt eingerichtet." });
      const response = await fetch("https://api.stripe.com/v1/payment_intents/" + encodeURIComponent(paymentRef), {
        headers: { Authorization: "Bearer " + secret },
      });
      const payment = await response.json() as { status?: string; currency?: string; amount_received?: number };
      if (!response.ok || payment.status !== "succeeded" || payment.currency !== "eur" ||
          payment.amount_received !== Math.round(total * 100)) {
        return json(402, { error: "Die Kartenzahlung konnte nicht bestätigt werden." });
      }
    } else {
      const clientId = (process.env.PAYPAL_CLIENT_ID || "").trim();
      const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || "").trim();
      const mode = (process.env.PAYPAL_MODE || process.env.PAYPAL_ENV || "sandbox").trim().toLowerCase();
      if (!clientId || !clientSecret) return json(503, { error: "PayPal ist serverseitig nicht korrekt eingerichtet." });
      const base = mode === "live" || mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
      const basic = Buffer.from(clientId + ":" + clientSecret).toString("base64");
      const tokenResponse = await fetch(base + "/v1/oauth2/token", {
        method: "POST",
        headers: { Authorization: "Basic " + basic, "Content-Type": "application/x-www-form-urlencoded" },
        body: "grant_type=client_credentials",
      });
      const tokenData = await tokenResponse.json() as { access_token?: string };
      if (!tokenResponse.ok || !tokenData.access_token) return json(502, { error: "PayPal-Zahlungsprüfung fehlgeschlagen." });
      const captureResponse = await fetch(base + "/v2/payments/captures/" + encodeURIComponent(paymentRef), {
        headers: { Authorization: "Bearer " + tokenData.access_token },
      });
      const capture = await captureResponse.json() as { status?: string; amount?: { currency_code?: string; value?: string } };
      if (!captureResponse.ok || capture.status !== "COMPLETED" || capture.amount?.currency_code !== "EUR" ||
          Number(capture.amount.value).toFixed(2) !== total.toFixed(2)) {
        return json(402, { error: "Die PayPal-Zahlung konnte nicht bestätigt werden." });
      }
    }

    const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const address = [body.street, body.postalCode, body.city, body.country].map(v => str(v)).filter(Boolean).join(", ");
    const itemRows = items.map(item =>
      "<tr><td style='padding:10px;border-bottom:1px solid #eee'>" + esc(item.title) +
      "</td><td style='padding:10px;border-bottom:1px solid #eee;text-align:center'>" + esc(item.quantity) +
      "</td><td style='padding:10px;border-bottom:1px solid #eee;text-align:right'>" + esc(Number(item.totalPrice || 0).toFixed(2)) + " €</td></tr>"
    ).join("");
    const commonDetails = "<p><b>Bestellnummer:</b> " + esc(orderId) +
      "<br><b>Rechnungsnummer:</b> " + esc(invoiceNumber) +
      "<br><b>Zahlungsart:</b> " + esc(paymentMethod) +
      "<br><b>Zahlungsreferenz:</b> " + esc(paymentRef) + "</p>" +
      "<table style='width:100%;border-collapse:collapse'><thead><tr><th style='text-align:left;padding:10px'>Artikel</th><th>Menge</th><th style='text-align:right'>Betrag</th></tr></thead><tbody>" + itemRows + "</tbody></table>" +
      "<table style='width:100%;border-collapse:collapse;margin-top:12px'><tr><td style='padding:6px'>Zwischensumme</td><td style='padding:6px;text-align:right'>" + subtotal.toFixed(2) + " €</td></tr><tr><td style='padding:6px'>Versand</td><td style='padding:6px;text-align:right'>" + shippingCost.toFixed(2) + " €</td></tr><tr><td style='padding:6px'>Enthaltene MwSt.</td><td style='padding:6px;text-align:right'>" + vatAmount.toFixed(2) + " €</td></tr><tr><td style='padding:10px 6px;border-top:1px solid #ddd'><b>Gesamtbetrag bezahlt</b></td><td style='padding:10px 6px;text-align:right;border-top:1px solid #ddd'><b>" + total.toFixed(2) + " €</b></td></tr></table>" +
      "<p><b>Lieferadresse:</b><br>" + esc(customerName) + "<br>" + esc(address) + "</p>";

    const customerHtml = "<div style='font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#40382f'>" +
      "<div style='background:#64765f;color:white;padding:24px;border-radius:12px 12px 0 0'><h1 style='margin:0'>AutoDuft</h1><p style='margin:8px 0 0'>Vielen Dank für deine Bestellung!</p></div>" +
      "<div style='padding:24px;border:1px solid #e8e1d6;border-top:0;border-radius:0 0 12px 12px'>" +
      "<h2>Dein Zahlungsbeleg und deine Bestellbestätigung</h2><p>Hallo " + esc(customerName) + ",</p><p>deine Zahlung war erfolgreich. Wir haben deine Bestellung erhalten und kümmern uns um die weitere Bearbeitung.</p>" +
      commonDetails + "<p>Bei Fragen antworte einfach auf diese E-Mail.</p><p>Viele Grüße<br><b>Dein AutoDuft-Team</b></p></div></div>";
    const ownerHtml = "<h2>Neue bezahlte Bestellung – AutoDuft</h2><p><b>Kunde:</b> " + esc(customerName) +
      "<br><b>E-Mail:</b> " + esc(customerEmail) + "<br><b>Telefon:</b> " + esc(body.customerPhone) +
      "<br><b>Zahlungsreferenz:</b> " + esc(paymentRef) + "</p>" + commonDetails;

    const sendEmail = async (to: string, subject: string, html: string) => {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + resendKey,
          "Content-Type": "application/json",
          "Idempotency-Key": "order-" + orderId + "-" + (to === customerEmail ? "customer" : "owner"),
        },
        body: JSON.stringify({ from, to: [to], reply_to: "th-sportwelt@outlook.de", subject, html }),
      });
      const result = await response.json() as { id?: string; message?: string };
      if (!response.ok) throw new Error(result.message || "Resend request failed (" + response.status + ")");
      return result.id || null;
    };

    // Attempt both messages independently: a failure for one recipient must not prevent the other.
    const [customerResult, ownerResult] = await Promise.allSettled([
      sendEmail(customerEmail, "Deine AutoDuft-Bestellung " + orderId + " ist bestätigt", customerHtml),
      sendEmail("th-sportwelt@outlook.de", "Neue Bestellung " + orderId + " – AutoDuft", ownerHtml),
    ]);
    const customerSent = customerResult.status === "fulfilled";
    const ownerSent = ownerResult.status === "fulfilled";
    if (!customerSent) console.error("[Customer order email]", customerResult.reason);
    if (!ownerSent) console.error("[Owner order email]", ownerResult.reason);
    return json(customerSent && ownerSent ? 200 : 207, {
      sent: ownerSent,
      customerSent,
      error: !customerSent ? "Kundenbestätigung konnte nicht versendet werden." : undefined,
      ownerError: !ownerSent ? "Shop-Benachrichtigung konnte nicht versendet werden." : undefined,
    });
  } catch (error) {
    console.error("[Order email function]", error instanceof Error ? error.message : "Unknown error");
    return json(500, { error: "Fehler beim Versand der Bestell-E-Mails." });
  }
};