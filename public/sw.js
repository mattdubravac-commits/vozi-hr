// Vozi.hr – obavijesti o novim porukama (radi i kad je aplikacija zatvorena)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil((async () => {
    // Ako je korisnik upravo u tom razgovoru, ne prikazuj obavijest
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (open.some(c => c.focused && c.visibilityState === "visible" && d.url && new URL(c.url).pathname === d.url)) return;
    await self.registration.showNotification(d.title || "Vozi.hr", {
      body: d.body || "Nova poruka", icon: "/icon-192.png", badge: "/icon-192.png",
      tag: d.tag, renotify: true, data: { url: d.url || "/poruke" },
    });
  })());
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/poruke", self.location.origin).href;
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const c = open.find(w => new URL(w.url).origin === self.location.origin);
    if (c) { await c.focus(); return c.navigate ? c.navigate(url) : null; }
    return self.clients.openWindow(url);
  })());
});
