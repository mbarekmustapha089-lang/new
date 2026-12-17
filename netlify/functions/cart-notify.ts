type CartEventItem = {
  title?: unknown;
  productId?: unknown;
  category?: unknown;
  scent?: unknown;
  quantity?: unknown;
  unitPrice?: unknown;
};

type NetlifyEvent = {
  httpMethod: string;
  body: string | null;
  headers?: Record<string, string | undefined>;
};

const json = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const recentByIp = new Map<string, number>();

const clean = (value: unknown, max = 120) =>
  typeof value === "string" ? value.replace(/[<>]/g, "").trim().slice(0, max) : "";

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });

  try {
    const resendKey = (process.env.RESEND_API_KEY || "").trim();
    const from = (process.env.RESEND_FROM_EMAIL || "").trim();
    if (!resendKey || !from) return json(503, { error: "Cart notifications are not configured." });

    const forwarded = event.headers?.["x-nf-client-connection-ip"] ||
      event.headers?.["X-Nf-Client-Connection-Ip"] || "unknown";
    const now = Date.now();
    const lastSent = recentByIp.get(forwarded) || 0;
    if (now - lastSent < 15000) return json(429, { error: "Please wait before sending another cart alert." });

    const body = JSON.parse(event.body || "{}") as { item?: CartEventItem; language?: unknown };
    const item = body.item || {};
    const title = clean(item.title, 120);
    const productId = clean(item.productId, 100);
    const category = clean(item.category, 40);
    const scent = clean(item.scent, 80);
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const language = clean(body.language, 8) || "de";

    if (!title || !productId || !["hanging_card", "bottle_perfume"].includes(category) ||
        !scent || !Number.isInteger(quantity) || quantity < 1 || quantity > 500 ||
        !Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 1000) {
      return json(400, { error: "Invalid cart event." });
    }

    recentByIp.set(forwarded, now);
    for (const [ip, timestamp] of recentByIp) {
      if (now - timestamp > 60 * 60 * 1000) recentByIp.delete(ip);
    }

    const euro = (unitPrice * quantity).toFixed(2);
    const html = "<div style='font-family:Arial,sans-serif;color:#40382f;max-width:560px'>" +
      "<h2>Neuer Warenkorb-Eintrag – otofuem.com</h2>" +
      "<p>Ein Besucher hat gerade einen Artikel in den Warenkorb gelegt.</p>" +
      "<table style='border-collapse:collapse;width:100%'>" +
      "<tr><td style='padding:8px;border-bottom:1px solid #eee'><b>Artikel</b></td><td style='padding:8px;border-bottom:1px solid #eee'>" + title + "</td></tr>" +
      "<tr><td style='padding:8px;border-bottom:1px solid #eee'><b>Produkt-ID</b></td><td style='padding:8px;border-bottom:1px solid #eee'>" + productId + "</td></tr>" +
      "<tr><td style='padding:8px;border-bottom:1px solid #eee'><b>Typ</b></td><td style='padding:8px;border-bottom:1px solid #eee'>" + (category === "bottle_perfume" ? "Flaschenduft" : "Duftanhänger") + "</td></tr>" +
      "<tr><td style='padding:8px;border-bottom:1px solid #eee'><b>Duft</b></td><td style='padding:8px;border-bottom:1px solid #eee'>" + scent + "</td></tr>" +
      "<tr><td style='padding:8px;border-bottom:1px solid #eee'><b>Menge</b></td><td style='padding:8px;border-bottom:1px solid #eee'>" + quantity + "</td></tr>" +
      "<tr><td style='padding:8px;border-bottom:1px solid #eee'><b>Artikelwert</b></td><td style='padding:8px;border-bottom:1px solid #eee'>" + euro + " EUR</td></tr>" +
      "<tr><td style='padding:8px;border-bottom:1px solid #eee'><b>Sprache</b></td><td style='padding:8px;border-bottom:1px solid #eee'>" + language + "</td></tr>" +
      "</table><p style='color:#777;font-size:12px'>Dies ist eine Warenkorb-Aktivität, noch keine Bestellung und keine Zahlung.</p></div>";

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + resendKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: ["th-sportwelt@outlook.de"],
        subject: "Neuer Warenkorb-Eintrag – " + title,
        html,
      }),
    });
    const result = await response.json() as { message?: string };
    if (!response.ok) {
      console.error("[Cart notification email]", result.message || response.status);
      return json(502, { error: "Could not send cart notification." });
    }
    return json(200, { sent: true });
  } catch (error) {
    console.error("[Cart notification]", error instanceof Error ? error.message : "Unknown error");
    return json(500, { error: "Could not process cart notification." });
  }
};
