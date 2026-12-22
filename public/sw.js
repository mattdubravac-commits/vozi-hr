// Skočne obavijesti su uklonjene: ovaj service worker se sam odjavljuje.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.registration.unregister()));
