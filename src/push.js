// Obavijesti na mobitel (Web Push)
const KEY = "BHQAIh-7IG23Xawi3LqguHS-L1qOwmWWJDWP1aJ9maqWhL2mwVVyaFchhnG4RgCzr2DoaQvOIAdLReqy8O2t0Tw";
const b64 = s => { const p = "=".repeat((4 - (s.length % 4)) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const reg = () => navigator.serviceWorker.register("/sw.js");

export const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
// iPhone: obavijesti rade samo kad je Vozi.hr dodan na početni zaslon
export const iosNeedsInstall = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches;

export async function pushState() {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const r = await navigator.serviceWorker.getRegistration("/");
  const s = r && (await r.pushManager.getSubscription());
  return s && Notification.permission === "granted" ? "on" : "off";
}

export async function pushOn(save) {
  if (!pushSupported()) throw new Error(iosNeedsInstall() ? "Na iPhoneu prvo dodaj Vozi.hr na početni zaslon (Podijeli → Dodaj na početni zaslon)." : "Ovaj preglednik ne podržava obavijesti.");
  const p = await Notification.requestPermission();
  if (p !== "granted") throw new Error(p === "denied" ? "Obavijesti su blokirane. Uključi ih u postavkama preglednika za ovu stranicu." : "Obavijesti nisu uključene.");
  const r = await reg(); await navigator.serviceWorker.ready;
  const s = (await r.pushManager.getSubscription()) || (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) }));
  const j = s.toJSON();
  await save(j.endpoint, j.keys.p256dh, j.keys.auth);
}

export async function pushOff(remove) {
  if (!pushSupported()) return;
  const r = await navigator.serviceWorker.getRegistration("/");
  const s = r && (await r.pushManager.getSubscription());
  if (!s) return;
  try { await remove(s.endpoint); } catch { /* svejedno odjavi uređaj */ }
  await s.unsubscribe();
}

// Pri pokretanju: registriraj service worker i osvježi pretplatu (ako je već uključena)
export async function pushInit(save) {
  if (!pushSupported()) return;
  try { const r = await reg(); const s = await r.pushManager.getSubscription(); if (s && Notification.permission === "granted" && save) { const j = s.toJSON(); await save(j.endpoint, j.keys.p256dh, j.keys.auth); } } catch { /* nije presudno */ }
}
