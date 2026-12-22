// sitemap.xml za Google: početna, pretraga, kategorije i svi aktivni oglasi
const SB = "https://hgbluiwxtnobawjyjody.supabase.co", KEY = "sb_publishable_gCYDIZIcvFNw1n1XN1Aa_A_oE52oKfd";

export default async req => {
  const o = new URL(req.url).origin;
  let ads = [];
  try {
    const r = await fetch(`${SB}/rest/v1/ads?select=id,created_at,sold&expires_at=gt.${new Date().toISOString()}&order=created_at.desc&limit=50000`, { headers: { apikey: KEY } });
    if (r.ok) ads = await r.json();
  } catch { /* samo osnovne stranice */ }
  const u = (loc, mod, pr) => `<url><loc>${o}${loc}</loc>${mod ? `<lastmod>${mod.slice(0, 10)}</lastmod>` : ""}${pr ? `<priority>${pr}</priority>` : ""}</url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[u("/", "", "1.0"), u("/trazi", "", "0.8"), ...ads.map(a => u("/oglas/" + a.id, a.created_at, a.sold ? "0.3" : "0.7"))].join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
};

export const config = { path: "/sitemap.xml" };
