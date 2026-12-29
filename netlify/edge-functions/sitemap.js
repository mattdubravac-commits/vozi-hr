// sitemap.xml za Google: početna, pretraga, kategorije i svi aktivni oglasi
const SB = "https://hgbluiwxtnobawjyjody.supabase.co", KEY = "sb_publishable_gCYDIZIcvFNw1n1XN1Aa_A_oE52oKfd";

const slug = a => [a.make, a.model, a.year, a.city].filter(Boolean).join(" ").toLowerCase().replace(/[čć]/g, "c").replace(/đ/g, "d").replace(/š/g, "s").replace(/ž/g, "z").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
const GUIDES = ["cijena", "fotografije", "dokumenti", "pregled", "prijevare"];

export default async req => {
  const o = new URL(req.url).origin;
  let ads = [];
  try {
    const r = await fetch(`${SB}/rest/v1/ads?select=id,created_at,sold,make,model,year,city&expires_at=gt.${new Date().toISOString()}&order=created_at.desc&limit=50000`, { headers: { apikey: KEY } });
    if (r.ok) ads = await r.json();
  } catch { /* samo osnovne stranice */ }
  const u = (loc, mod, pr) => `<url><loc>${o}${loc.replace(/&/g, "&amp;")}</loc>${mod ? `<lastmod>${mod.slice(0, 10)}</lastmod>` : ""}${pr ? `<priority>${pr}</priority>` : ""}</url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[u("/", "", "1.0"), u("/trazi", "", "0.8"), u("/savjeti", "", "0.5"), ...GUIDES.map(g => u("/savjeti/" + g, "", "0.5")), u("/trgovci", "", "0.5"), u("/marke", "", "0.5"), u("/cjenik", "", "0.4"),
  ...[...new Set(ads.filter(a => !a.sold).map(a => a.make))].map(m => u("/trazi?make=" + encodeURIComponent(m), "", "0.6")),
  ...[...new Set(ads.filter(a => !a.sold).map(a => a.city).filter(Boolean))].map(c => u("/trazi?city=" + encodeURIComponent(c), "", "0.5")),
  ...ads.map(a => u("/oglas/" + slug(a) + "-" + a.id, a.created_at, a.sold ? "0.3" : "0.7"))].join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
};

export const config = { path: "/sitemap.xml" };
