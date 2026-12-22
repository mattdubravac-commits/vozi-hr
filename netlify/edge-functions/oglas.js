// Pregled linka oglasa (WhatsApp, Facebook, Viber…): u stranicu upisuje sliku, naziv i cijenu vozila
const SB = "https://hgbluiwxtnobawjyjody.supabase.co", KEY = "sb_publishable_gCYDIZIcvFNw1n1XN1Aa_A_oE52oKfd";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const num = n => Math.round(+n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export default async (req, context) => {
  const res = await context.next();
  try {
    const id = new URL(req.url).pathname.split("/")[2] || "";
    if (!/^[0-9a-f-]{36}$/i.test(id) || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    const r = await fetch(`${SB}/rest/v1/ads?id=eq.${id}&select=make,model,year,km,fuel,price,city,photos,sold`, { headers: { apikey: KEY } });
    const a = r.ok ? (await r.json())[0] : null;
    if (!a) return res;
    const t = `${a.make} ${a.model} – ${num(a.price)} €`;
    const d = [a.year, a.km ? num(a.km) + " km" : "", a.fuel, a.city].filter(Boolean).join(" · ") + (a.sold ? " · PRODANO" : "");
    const img = (a.photos && a.photos[0]) || new URL("/og.jpg", req.url).href;
    const tags = `<meta property="og:type" content="website" />
    <meta property="og:site_name" content="Vozi.hr" />
    <meta property="og:url" content="${esc(req.url)}" />
    <meta property="og:title" content="${esc(t)}" />
    <meta property="og:description" content="${esc(d)}" />
    <meta property="og:image" content="${esc(img)}" />
    <meta name="twitter:card" content="summary_large_image" />
  `;
    const html = (await res.text())
      .replace(/[ \t]*<meta (property="og:|name="twitter:)[^>]*>\n?/g, "")
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(t)} | Vozi.hr</title>`)
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(d)}" />`)
      .replace("</head>", tags + "</head>");
    const h = new Headers(res.headers); h.delete("content-length");
    return new Response(html, { status: res.status, headers: h });
  } catch {
    return res;
  }
};

export const config = { path: "/oglas/*" };
