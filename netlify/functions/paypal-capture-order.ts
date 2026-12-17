type NetlifyEvent = { httpMethod: string; queryStringParameters?: Record<string, string | undefined> };

const json = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });
  const orderId = (event.queryStringParameters?.orderId || "").trim();
  if (!/^[A-Z0-9]{10,32}$/.test(orderId)) return json(400, { error: "Invalid PayPal order ID." });

  const clientId = (process.env.PAYPAL_CLIENT_ID || "").trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || "").trim();
  if (!clientId || !clientSecret) return json(503, { error: "PayPal is not configured on the Netlify payment functions." });

  try {
    const modeValue = (process.env.PAYPAL_MODE || process.env.PAYPAL_ENV || process.env.PAYPAL_ENVIRONMENT || "sandbox").trim().toLowerCase();
    const base = modeValue === "live" || modeValue === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
    const auth = Buffer.from(clientId + ":" + clientSecret).toString("base64");
    const tokenResponse = await fetch(base + "/v1/oauth2/token", {
      method: "POST",
      headers: { Authorization: "Basic " + auth, "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials",
    });
    const tokenData = await tokenResponse.json() as { access_token?: string };
    if (!tokenResponse.ok || !tokenData.access_token) return json(502, { error: "PayPal authentication failed. Check the Live credentials and mode." });

    const detailsResponse = await fetch(base + "/v2/checkout/orders/" + encodeURIComponent(orderId), {
      headers: { Authorization: "Bearer " + tokenData.access_token },
    });
    const details = await detailsResponse.json() as {
      id?: string; status?: string;
      purchase_units?: Array<{ custom_id?: string; amount?: { currency_code?: string; value?: string } }>;
    };
    const unit = details.purchase_units?.[0];
    const expected = unit?.amount?.value ? Number(unit.amount.value).toFixed(2) : "";
    if (!detailsResponse.ok || details.id !== orderId || details.status !== "APPROVED" ||
      !unit?.custom_id?.startsWith("otofuem-") || unit.amount?.currency_code !== "EUR" || !/^\d+\.\d{2}$/.test(expected)) {
      return json(402, { error: "The PayPal order is invalid or has not been approved." });
    }

    const captureResponse = await fetch(base + "/v2/checkout/orders/" + encodeURIComponent(orderId) + "/capture", {
      method: "POST",
      headers: { Authorization: "Bearer " + tokenData.access_token, "Content-Type": "application/json" },
    });
    const captured = await captureResponse.json() as {
      status?: string; payer?: { email_address?: string; name?: { given_name?: string; surname?: string } };
      purchase_units?: Array<{ custom_id?: string; payments?: { captures?: Array<{ id?: string; status?: string; amount?: { currency_code?: string; value?: string } }> } }>;
    };
    const purchase = captured.purchase_units?.[0];
    const payment = purchase?.payments?.captures?.[0];
    const capturedAmount = payment?.amount?.value ? Number(payment.amount.value).toFixed(2) : "0.00";
    if (!captureResponse.ok || captured.status !== "COMPLETED" || purchase?.custom_id !== unit.custom_id ||
      !payment || payment.status !== "COMPLETED" || !payment.id ||
      payment.amount?.currency_code !== "EUR" || capturedAmount !== expected) {
      return json(402, { error: "The PayPal payment could not be completed or verified." });
    }

    return json(200, {
      status: "COMPLETED",
      captureId: payment.id,
      amount: capturedAmount,
      currency: "EUR",
      payerEmail: captured.payer?.email_address || "",
      payerName: [captured.payer?.name?.given_name, captured.payer?.name?.surname].filter(Boolean).join(" "),
    });
  } catch (error) {
    console.error("[PayPal Netlify capture]", error instanceof Error ? error.message : "Unknown error");
    return json(500, { error: "PayPal payment capture failed." });
  }
};
