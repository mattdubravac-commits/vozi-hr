// Vozi.hr – service worker potreban za instalaciju aplikacije. Ne sprema ništa: svi zahtjevi idu na mrežu.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => { /* mreža kao i inače */ });
