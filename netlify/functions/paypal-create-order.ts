import crypto from "node:crypto";

type NetlifyEvent = { httpMethod: string; body: string | null };

const json = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

const CARD_IDS = new Set(["card-deutschland", "card-tuerkei", "card-albanien", "card-italien", "card-griechenland", "card-bosnien", "card-bulgarien"]);
const CUSTOM_CARD_IDS = new Set(["card-custom-graphic", "card-custom-viereck", "card-custom-auto", "card-custom-haus", "card-custom-herz", "card-custom-trikot"]);
const BOTTLE_IDS = new Set(["bottle-amber-oak", "bottle-sea-bergamot", "bottle-white-musk", "bottle-fig-cedar"]);

function getTotals(rawItems: unknown) {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) throw new Error("Invalid cart items");
  let subtotal = 0;
  let itemCount = 0;
  for (const raw of rawItems as Array<{ productId?: unknown; quantity?: unknown }>) {
    if (!raw || typeof raw !== "object") throw new Error("Invalid item entry");
    const id = typeof raw.productId === "string" ? raw.productId.trim() : "";
    const qty = typeof raw.quantity === "number" ? raw.quantity : Number(raw.quantity);
    if (!Number.isInteger(qty) || qty < 10 || qty > 500) throw new Error("Invalid item quantity");
    if (BOTTLE_IDS.has(id)) subtotal += 9.9 * qty;
    else if (CARD_IDS.has(id) || CUSTOM_CARD_IDS.has(id)) subtotal += 0.7 * qty;
    else throw new Error("Unknown product in cart");
    itemCount += qty;
  }
  subtotal = Number(subtotal.toFixed(2));
  const shipping = subtotal >= 50 ? 0 : 4.9;
  const total = Number((subtotal + shipping).toFixed(2));
  if (total <= 0 || total > 100500) throw new Error("Order total out of allowed bounds");
  return { subtotal, shipping, total, itemCount };
}

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });
  const clientId = (process.env.PAYPAL_CLIENT_ID || "").trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || "").trim();
  if (!clientId || !clientSecret) return json(503, { error: "PayPal is not configured on the Netlify payment functions." });

  try {
    const body = JSON.parse(event.body || "{}") as {
      items?: unknown;
      shipping?: { customerName?: unknown; customerEmail?: unknown; street?: unknown; postalCode?: unknown; city?: unknown };
    };
    const totals = getTotals(body.items);
    const shipping = body.shipping;
    if (!shipping ||
      typeof shipping.customerName !== "string" || shipping.customerName.trim().length < 2 ||
      typeof shipping.customerEmail !== "string" || !shipping.customerEmail.includes("@") ||
      typeof shipping.street !== "string" || shipping.street.trim().length < 2 ||
      typeof shipping.postalCode !== "string" || shipping.postalCode.trim().length < 2 ||
      typeof shipping.city !== "string" || shipping.city.trim().length < 2) {
      return json(400, { error: "Please complete all required delivery address fields." });
    }

    const modeValue = (process.env.PAYPAL_MODE || process.env.PAYPAL_ENV || process.env.PAYPAL_ENVIRONMENT || "sandbox").trim().toLowerCase();
    const base = modeValue === "live" || modeValue === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
    const auth = Buffer.from(clientId + ":" + clientSecret).toString("base64");
    const tokenResponse = await fetch(base + "/v1/oauth2/token", {
      method: "POST",
      headers: { Authorization: "Basic " + auth, "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials",
    });
    const tokenData = await tokenResponse.json() as { access_token?: string; error_description?: string };
    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("[PayPal Netlify OAuth]", tokenResponse.status, tokenData.error_description || "Authentication failed");
      return json(502, { error: "PayPal authentication failed. Check that the Live Client ID, Secret, and mode belong to the same PayPal app." });
    }

    const total = totals.total.toFixed(2);
    const paypalResponse = await fetch(base + "/v2/checkout/orders", {
      method: "POST",
      headers: { Authorization: "Bearer " + tokenData.access_token, "Content-Type": "application/json" },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{
          custom_id: "otofuem-" + crypto.randomUUID(),
          description: "Auto-Duftanhänger Bestellung (" + totals.itemCount + " Artikel)",
          amount: {
            currency_code: "EUR",
            value: total,
            breakdown: {
              item_total: { currency_code: "EUR", value: totals.subtotal.toFixed(2) },
              shipping: { currency_code: "EUR", value: totals.shipping.toFixed(2) },
            },
          },
        }],
        application_context: { brand_name: "Auto-Duftanhänger", shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW" },
      }),
    });
    const paypalData = await paypalResponse.json() as { id?: string; name?: string; message?: string; debug_id?: string; details?: Array<{ issue?: string; description?: string }> };
    if (!paypalResponse.ok || !paypalData.id) {
      const details = [paypalData.name, paypalData.message, ...(paypalData.details || []).map(x => [x.issue, x.description].filter(Boolean).join(": "))].filter(Boolean).join(" — ");
      console.error("[PayPal Netlify create order]", paypalResponse.status, details, paypalData.debug_id || "");
      return json(502, { error: "PayPal could not create the order.", details: details || "PayPal returned an unexpected response.", debugId: paypalData.debug_id || null });
    }
    return json(200, { id: paypalData.id, total, currency: "EUR" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error";
    console.error("[PayPal Netlify create order]", message);
    return json(400, { error: message.startsWith("Invalid") || message.startsWith("Unknown") ? message : "PayPal order request failed." });
  }
};
