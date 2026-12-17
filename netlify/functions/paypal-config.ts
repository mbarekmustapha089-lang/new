type NetlifyEvent = { httpMethod: string };

const json = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod !== "GET") return json(405, { error: "Method not allowed." });

  const clientId = (process.env.PAYPAL_CLIENT_ID || "").trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || "").trim();
  const configuredMode = (process.env.PAYPAL_MODE || process.env.PAYPAL_ENV || process.env.PAYPAL_ENVIRONMENT || "sandbox").trim().toLowerCase();
  const mode = configuredMode === "live" || configuredMode === "production" ? "live" : "sandbox";

  return json(200, {
    configured: Boolean(clientId && clientSecret),
    clientId: clientId && clientSecret ? clientId : null,
    recipientEmail: (process.env.PAYPAL_RECEIVER_EMAIL || "th-sportwelt@outlook.de").trim(),
    mode,
  });
};
