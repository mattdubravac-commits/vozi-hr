// Vozi.hr – service worker: brže ponovno otvaranje i rad uz slab signal.
// - stranica (HTML): s mreže, a ako mreža ne odgovori za 3 s ili nema signala, zadnja spremljena
// - datoteke aplikacije (/assets, ikone): iz spremišta (imena im se mijenjaju sa svakom novom verzijom)
// - fotografije oglasa: iz spremišta, najviše ~300 zadnjih
// Prijava, poruke i podaci iz baze uvijek idu na mrežu.
const V = "vozi-v1", PAGE = V + "-page", APP = V + "-app", IMG = V + "-img";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(PAGE).then(c => c.add("/").catch(() => { }))); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (!k.startsWith(V)) await caches.delete(k);
  await self.clients.claim();
})()));

const trim = async (name, max) => { const c = await caches.open(name), k = await c.keys(); for (let i = 0; i < k.length - max; i++) await c.delete(k[i]); };
const cacheFirst = async (req, name, max) => {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") { c.put(req, res.clone()); trim(name, max); }
  return res;
};
const page = async req => {
  const c = await caches.open(PAGE);
  const net = fetch(req).then(res => { if (res.ok) c.put("/", res.clone()); return res; });
  const late = new Promise(r => setTimeout(r, 3000)).then(() => c.match("/"));
  try { return (await Promise.race([net, late.then(x => x || net)])) || await net; }
  catch { return (await c.match("/")) || Response.error(); }
};

self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (r.mode === "navigate" && u.origin === location.origin) return e.respondWith(page(r));
  if (u.origin === location.origin && (u.pathname.startsWith("/assets/") || /\.(png|svg|jpg|webp|ico|woff2)$/.test(u.pathname))) return e.respondWith(cacheFirst(r, APP, 120));
  if (u.hostname.endsWith(".supabase.co") && u.pathname.startsWith("/storage/v1/object/public/")) return e.respondWith(cacheFirst(r, IMG, 300));
});
