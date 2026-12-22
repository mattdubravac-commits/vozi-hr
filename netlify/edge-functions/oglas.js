// Pregled linka oglasa (WhatsApp, Facebook, Viber…) i Google: u stranicu upisuje sliku, naziv, cijenu,
// opis, kanonski link i strukturirane podatke (schema.org) vozila
const SB = "https://hgbluiwxtnobawjyjody.supabase.co", KEY = "sb_publishable_gCYDIZIcvFNw1n1XN1Aa_A_oE52oKfd";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const num = n => Math.round(+n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// Samo pretraživači i aplikacije za pregled linka trebaju ove podatke; ljudima se stranica šalje odmah,
// a aplikacija sama postavi naslov i opis
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|facebot|whatsapp|viber|telegram|skype|slack|discord|twitter|linkedin|pinterest|embedly|quora|vkshare|redditbot|applebot|bingpreview|google|yandex|baidu|duckduck|preview|lighthouse|headless/i;

export default async (req, context) => {
  if (!BOT.test(req.headers.get("user-agent") || "")) return; // nastavlja na običnu (keširanu) stranicu
  const res = await context.next();
  try {
    const id = new URL(req.url).pathname.split("/")[2] || "";
    if (!/^[0-9a-f-]{36}$/i.test(id) || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    const r = await fetch(`${SB}/rest/v1/ads?id=eq.${id}&select=make,model,year,km,fuel,gear,price,city,photos,sold,descr,cat,expires_at,created_at`, { headers: { apikey: KEY } });
    const a = r.ok ? (await r.json())[0] : null;
    if (!a) return res;
    const t = `${a.make} ${a.model} – ${num(a.price)} €`;
    const d = [a.year, a.km ? num(a.km) + " km" : "", a.fuel, a.city].filter(Boolean).join(" · ") + (a.sold ? " · PRODANO" : "");
    const img = (a.photos && a.photos[0]) || new URL("/og.jpg", req.url).href;
    const url = new URL("/oglas/" + id, req.url).href;
    const expired = a.expires_at && new Date(a.expires_at) < new Date();
    const desc = (d + (a.descr ? ". " + a.descr.replace(/\s+/g, " ") : "")).slice(0, 300);
    const car = a.cat === 1 || a.cat === 5;
    const ld = {
      "@context": "https://schema.org", "@type": car ? "Car" : "Product",
      name: `${a.make} ${a.model}`, brand: { "@type": "Brand", name: a.make }, model: a.model,
      image: a.photos && a.photos.length ? a.photos : [img], description: desc, url,
      ...(car ? { vehicleModelDate: String(a.year || ""), fuelType: a.fuel || undefined, vehicleTransmission: a.gear || undefined, ...(a.km ? { mileageFromOdometer: { "@type": "QuantitativeValue", value: a.km, unitCode: "KMT" } } : {}) } : {}),
      offers: { "@type": "Offer", price: +a.price, priceCurrency: "EUR", url, itemCondition: "https://schema.org/UsedCondition",
        availability: a.sold || expired ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
        ...(a.city ? { availableAtOrFrom: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: a.city, addressCountry: "HR" } } } : {}) },
    };
    const tags = `<meta property="og:type" content="website" />
    <meta property="og:site_name" content="Vozi.hr" />
    <meta property="og:url" content="${esc(req.url)}" />
    <meta property="og:title" content="${esc(t)}" />
    <meta property="og:description" content="${esc(d)}" />
    <meta property="og:image" content="${esc(img)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="${esc(url)}" />
    <meta name="robots" content="${expired ? "noindex" : "index, follow"}" />
    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
  `;
    const html = (await res.text())
      .replace(/[ \t]*<meta (property="og:|name="twitter:)[^>]*>\n?/g, "")
      .replace(/[ \t]*<meta name="robots"[^>]*>\n?/, "")
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(`${a.make} ${a.model} ${a.year || ""}${a.city ? ", " + a.city : ""} – ${num(a.price)} €`)} | Vozi.hr</title>`)
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}" />`)
      .replace("</head>", tags + "</head>");
    const h = new Headers(res.headers); h.delete("content-length");
    return new Response(html, { status: res.status, headers: h });
  } catch {
    return res;
  }
};

export const config = { path: "/oglas/*" };
