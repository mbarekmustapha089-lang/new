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
    const resendKey = (process.env."RESEND_API_KEY") || "").trim();
    const from = (process.env."RESEND_FROM_EMAIL") || "").trim();
    if (!resendKey || !from) {
      return json(503, { error: "E-Mail-Versand ist noch nicht eingerichtet. Bitte RESEND_API_KEY und RESEND_FROM_EMAIL in Netlify hinterlegen." });
    }

    const body = JSON.parse(event.body || "{}") as {
      orderId?: unknown; invoiceNumber?: unknown; paymentMethod?: unknown;
      paymentRef?: unknown; customerName?: unknown; customerEmail?: unknown;
      customerPhone?: unknown; street?: unknown; postalCode?: unknown;
      city?: unknown; country?: unknown; total?: unknown; items?: unknown;
    };
    const str = (v: unknown, max = 200) => typeof v === "string" ? v.trim().slice(0, max) : "";
    const orderId = str(body.orderId, 100);
    const customerName = str(body.customerName, 120);
    const customerEmail = str(body.customerEmail, 254);
    const paymentMethod = str(body.paymentMethod, 30);
    const paymentRef = str(body.paymentRef, 100);
    const total = Number(body.total);
    const items = Array.isArray(body.items) ? body.items.slice(0, 50) as OrderItem[] : [];

    if (!orderId || customerName.length < 2 || !customerEmail.includes("@") ||
        !["PayPal", "Kreditkarte"].includes(paymentMethod) || !paymentRef ||
        !Number.isFinite(total) || total <= 0 || items.length === 0) {
      return json(400, { error: "Ungültige Bestelldaten." });
    }

    // Verify the actual captured/settled payment before sending an order email.
    if (paymentMethod === "Kreditkarte") {
      const secret = (process.env."STRIPE_SECRET_KEY") || "").trim();
      if (!secret.startsWith("sk_")) return json(503, { error: "Stripe ist serverseitig nicht korrekt eingerichtet." });
      const response = await fetch("https://api.stripe.com/v1/payment_intents/" + encodeURIComponent(paymentRef), {
        headers: { Authorization: "Bearer " + secret },
      });
      const payment = await response.json() as { status?: string; currency?: string; amount_received?: number };
      if (!response.ok || payment.status !== "succeeded" || payment.currency !== "eur" ||
          payment.amount_received !== Math.round(total * 100)) {
        return json(402, { error: "Die Kartenzahlung konnte nicht bestätigt werden." });
      }
    } else {
      const clientId = (process.env."PAYPAL_CLIENT_ID") || "").trim();
      const clientSecret = (process.env."PAYPAL_CLIENT_SECRET") || "").trim();
      const mode = (process.env."PAYPAL_MODE") || process.env."PAYPAL_ENV") || "sandbox").trim().toLowerCase();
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
    const itemLines = items.map(item =>
      "<li>" + esc(item.title) + " — Menge: " + esc(item.quantity) + " — " + esc(item.totalPrice) + " €</li>"
    ).join("");
    const address = [body.street, body.postalCode, body.city, body.country].map(v => str(v)).filter(Boolean).join(", ");
    const html = "<h2>Neue bezahlte Bestellung</h2><p><b>Bestellnummer:</b> " + esc(orderId) +
      "<br><b>Rechnung:</b> " + esc(body.invoiceNumber) + "<br><b>Kunde:</b> " + esc(customerName) +
      "<br><b>E-Mail:</b> " + esc(customerEmail) + "<br><b>Telefon:</b> " + esc(body.customerPhone) +
      "<br><b>Lieferadresse:</b> " + esc(address) + "<br><b>Zahlungsart:</b> " + esc(paymentMethod) +
      "<br><b>Zahlungsreferenz:</b> " + esc(paymentRef) + "<br><b>Gesamt:</b> " + total.toFixed(2) + " €</p><h3>Artikel</h3><ul>" + itemLines + "</ul>";

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + resendKey,
        "Content-Type": "application/json",
        "Idempotency-Key": "order-notification-" + orderId,
      },
      body: JSON.stringify({
        from,
        to: ["th-sportwelt@outlook.de"],
        subject: "Neue Bestellung " + orderId,
        html,
      }),
    });
    const emailData = await emailResponse.json() as { id?: string; message?: string };
    if (!emailResponse.ok) {
      console.error("[Order email]", emailResponse.status, emailData.message || "Resend request failed");
      return json(502, { error: "Die Bestell-E-Mail konnte nicht versendet werden." });
    }
    return json(200, { sent: true, emailId: emailData.id || null });
  } catch (error) {
    console.error("[Order email function]", error instanceof Error ? error.message : "Unknown error");
    return json(500, { error: "Fehler beim Versand der Bestell-E-Mail." });
  }
};
