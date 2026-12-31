import { THEME_CSS } from "./theme.js";
import { useState, useEffect, useMemo, useRef, lazy, Suspense } from "react";
import { Vehicle } from "./vehicles.jsx";
import { Ic } from "./icons.jsx";
import { CATS, BODY, BN, eur, FUELS, GEARS, COLORS, KS, pwCheck, DRIVES, EQUIP, EQ_GROUP, warText, county, adSlug, fold, startsWord } from "./data.js";
import { PwMeter } from "./Profile.jsx";
import { setViewHandler, unwind, openLayer, closeLayer } from "./nav.js";
const PostForm = lazy(() => import("./PostForm.jsx")); // učitava se tek kad zatreba
import { DARK_CSS } from "./dark.js";
import { Privacy, Terms, LEGAL_CSS } from "./Legal.jsx";
import { Profile, Seller, PROFILE_CSS, initials as ini } from "./Profile.jsx";
import { Inbox, Chat, MSG_CSS, unread } from "./Messages.jsx";
import { Lightbox, GAL_CSS } from "./Gallery.jsx";
import { QuickSearch, BrandGrid, AllMakes, TopList, Dealers, GuideCards, Trust, HOME_CSS } from "./Home.jsx";
import { Guides, GUIDES, GUIDE_CSS } from "./Guides.jsx";
import { Pricing, PRICING_CSS } from "./Pricing.jsx";
import { SearchForm, SEARCHFORM_CSS } from "./SearchForm.jsx";
import { SearchBox, SUGGEST_CSS } from "./Suggest.jsx";
const BulkImport = lazy(() => import("./Import.jsx").then(m => ({ default: m.BulkImport })));
import { ADMIN2_CSS } from "./Admin2.jsx";
import { Stats, Admin, EXTRA_CSS, HideSheet, ReportSheet, FeatureInfo, ReviewSheet, SellerReviews, Stars } from "./Extras.jsx";

const CE = a => <div className="vph"><Vehicle k={a.cat === 1 && BN[a.body] ? a.body : (CATS.find(c => c[0] === a.cat) || CATS[0])[3]} /></div>;
const SEED = [];
const mem = {};
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return k in mem ? mem[k] : d; } },
  set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const SB = "https://hgbluiwxtnobawjyjody.supabase.co", KEY = "sb_publishable_gCYDIZIcvFNw1n1XN1Aa_A_oE52oKfd";
const tr = m => /pwned|leaked|known to be weak|easy to guess|weak_password/i.test(m) ? "Ova lozinka se pojavila u curenju podataka na internetu ili je prelagana. Odaberi drugu." : /password should be at least|password.*characters/i.test(m) ? "Lozinka je prekratka." : /invalid login/i.test(m) ? "Pogrešan email ili lozinka." : /already|registered/i.test(m) ? "Račun s ovim emailom već postoji." : /rate limit/i.test(m) ? "Previše pokušaja, pokušaj kasnije." : /not confirmed/i.test(m) ? "Potvrdi email pa se prijavi." : m;
// Sličica 480px za popis oglasa (iz lokalne ili već spremljene fotografije)
const makeThumb = src => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => { const s = Math.min(1, 480 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); c.toBlob(b => b ? ok(b) : no(new Error("thumb")), "image/jpeg", 0.72); }; i.onerror = no; i.src = src; });
const img0 = a => a.thumb || a.photos[0];
const map = r => ({ ...r, desc: r.descr || "", ownerName: r.owner_name, ownerEmail: r.owner_email, created: new Date(r.created_at).getTime(), km: r.km || 0, price: +r.price, photos: r.photos || [], body: r.body || "", regMonth: r.reg_month || 0, sold: !!r.sold, oldPrice: r.old_price ? +r.old_price : 0, expires: r.expires_at ? new Date(r.expires_at).getTime() : 0, expired: !!r.expires_at && new Date(r.expires_at).getTime() < Date.now(), thumb: r.thumb || "", details: r.details || {}, equip: r.equip || [], featured: !!r.featured_until && new Date(r.featured_until).getTime() > Date.now(), featuredUntil: r.featured_until ? new Date(r.featured_until).getTime() : 0, showcase: !!r.showcase_until && new Date(r.showcase_until).getTime() > Date.now(), showcaseUntil: r.showcase_until ? new Date(r.showcase_until).getTime() : 0, hidden: !!r.hidden_at, hiddenReason: r.hidden_reason || "", reviewed: !!r.reviewed_at });
const sb = {
  s: () => ls.get("vozi_sb", null),
  session() { const s = this.s(); return s && s.me ? s : null; },
  async req(path, o = {}) {
    let s = this.s();
    if (s && s.exp < Date.now() / 1000 + 30) s = await this.refresh(s);
    const h = { apikey: KEY, ...(s ? { Authorization: "Bearer " + s.token } : {}), ...(o.json ? { "Content-Type": "application/json" } : {}), ...(o.headers || {}) };
    const r = await fetch(SB + path, { method: o.method || "GET", headers: h, body: o.json ? JSON.stringify(o.json) : o.body });
    const t = await r.text(); let d; try { d = t ? JSON.parse(t) : null; } catch { d = t; }
    if (!r.ok) throw new Error(tr((d && (d.msg || d.message || d.error_description || d.error)) || "Greška " + r.status));
    return d;
  },
  meOf: u => ({ id: u.id, email: u.email, name: u.user_metadata?.name || u.user_metadata?.full_name || u.email, phone: u.user_metadata?.phone || "", since: u.created_at }),
  setMe(me) { const s = this.s(); if (s) ls.set("vozi_sb", { ...s, me }); return me; },
  // Svježi podaci računa (ime, telefon, datum registracije)
  async refreshMe() { return this.session() ? this.setMe(this.meOf(await this.req("/auth/v1/user"))) : null; },
  async updateProfile(me, { name, phone }) {
    const u = await this.req("/auth/v1/user", { method: "PUT", json: { data: { name, phone } } });
    if (name !== me.name) await this.req(`/rest/v1/ads?owner=eq.${me.id}`, { method: "PATCH", json: { owner_name: name } });
    return this.setMe(this.meOf(u));
  },
  async changePass(email, cur, nw) {
    try { await this.signIn(email, cur); } catch { throw new Error("Trenutna lozinka nije točna."); }
    await this.setPass(nw);
  },
  save(d) { const me = this.meOf(d.user); ls.set("vozi_sb", { token: d.access_token, ref: d.refresh_token, exp: d.expires_at || Math.floor(Date.now() / 1000) + d.expires_in, me }); return me; },
  async refresh(s) { try { const r = await fetch(SB + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.ref }) }); const d = await r.json(); if (!r.ok) throw 0; this.save(d); return this.s(); } catch { ls.set("vozi_sb", null); return null; } },
  // Bez potvrde emaila vraća korisnika; ako Supabase traži potvrdu, vraća null (link stiže na email)
  async signUp(email, password, name, phone) { const d = await this.req("/auth/v1/signup?redirect_to=" + encodeURIComponent(location.origin), { method: "POST", json: { email, password, data: { name, phone } } }); return d.access_token ? this.save(d) : null; },
  recover(email) { return this.req("/auth/v1/recover?redirect_to=" + encodeURIComponent(location.origin), { method: "POST", json: { email } }); },
  // Prijava iz linka u emailu (potvrda računa ili nova lozinka)
  async fromLink(l) { const user = await (await fetch(SB + "/auth/v1/user", { headers: { apikey: KEY, Authorization: "Bearer " + l.access_token } })).json(); if (!user?.id) throw new Error("Link nije valjan ili je istekao."); return this.save({ ...l, expires_at: +l.expires_at || 0, expires_in: +l.expires_in || 3600, user }); },
  // Koje su vanjske prijave uključene u Supabaseu (Google…)
  async providers() { try { return (await this.req("/auth/v1/settings")).external || {}; } catch { return {}; } },
  google() { location.href = SB + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(location.origin + "/"); },
  setPass(password) { return this.req("/auth/v1/user", { method: "PUT", json: { password } }); },
  async signIn(email, password) { return this.save(await this.req("/auth/v1/token?grant_type=password", { method: "POST", json: { email, password } })); },
  out() { ls.set("vozi_sb", null); },
  adsRaw() { return this.req("/rest/v1/ads?select=*&order=created_at.desc"); },
  // Nova objava (id prazan) ili spremanje promjena postojećeg oglasa (id zadan)
  async saveAd(f, photos, me, id, prev) {
    const urls = [];
    for (const [i, p] of photos.entries()) {
      if (/^https?:/.test(p)) { urls.push(p); continue; } // fotografija je već na poslužitelju
      const b = await (await fetch(p)).blob(); const path = `${me.id}/${Date.now()}-${i}.jpg`;
      await this.req("/storage/v1/object/ad-photos/" + path, { method: "POST", body: b, headers: { "Content-Type": "image/jpeg" } }); urls.push(`${SB}/storage/v1/object/public/ad-photos/${path}`);
    }
    const row = { cat: f.cat, make: f.make, model: f.model, year: f.year, km: f.km, fuel: f.fuel, gear: f.gear, price: f.price, city: f.city, phone: f.phone, descr: f.desc, photos: urls, owner_name: me.name, details: f.details || {}, equip: f.equip || [] };
    // Mala naslovna slika za brže učitavanje popisa
    let thumb = prev?.thumb && prev.photos?.[0] === urls[0] ? prev.thumb : "";
    if (!thumb && photos[0]) try {
      const b = await makeThumb(photos[0]), path = `${me.id}/${Date.now()}-t.jpg`;
      await this.req("/storage/v1/object/ad-photos/" + path, { method: "POST", body: b, headers: { "Content-Type": "image/jpeg" } }); thumb = `${SB}/storage/v1/object/public/ad-photos/${path}`;
    } catch { /* bez sličice: koristi se prva fotografija */ }
    if (thumb || urls[0]) row.thumb = thumb || null;
    const send = json => id ? this.req(`/rest/v1/ads?id=eq.${id}`, { method: "PATCH", json, headers: { Prefer: "return=representation" } }) : this.req("/rest/v1/ads", { method: "POST", json, headers: { Prefer: "return=representation" } });
    const extra = id ? { body: f.cat === 1 && f.body ? f.body : null, reg_month: f.month ? +f.month : null } : { ...(f.cat === 1 && f.body ? { body: f.body } : {}), ...(f.month ? { reg_month: +f.month } : {}) };
    let r;
    // ako stupci "body"/"reg_month" još ne postoje u bazi (vidi supabase/add_body.sql), spremi bez njih
    try { r = await send({ ...row, ...extra }); } catch (e) { if (!Object.keys(extra).length || !/body|reg_month|column/i.test(e.message)) throw e; r = await send(row); }
    if (!r || !r[0]) throw new Error("Baza ne dopušta izmjenu oglasa. Pokreni supabase/edit_sold.sql.");
    return map(r[0]);
  },
  async setSold(id, sold) {
    const r = await this.req(`/rest/v1/ads?id=eq.${id}`, { method: "PATCH", json: { sold }, headers: { Prefer: "return=representation" } }).catch(e => { throw new Error(/sold|column/i.test(e.message) ? "Pokreni supabase/edit_sold.sql u Supabaseu." : e.message); });
    if (!r || !r[0]) throw new Error("Baza ne dopušta izmjenu oglasa. Pokreni supabase/edit_sold.sql.");
    return map(r[0]);
  },
  // Brisanje računa: fotografije iz spremišta, pa favoriti, oglasi i račun (supabase/delete_account.sql)
  async deleteAccount(uid) {
    try {
      const l = await this.req("/storage/v1/object/list/ad-photos", { method: "POST", json: { prefix: uid, limit: 1000 } });
      if (l?.length) await this.req("/storage/v1/object/ad-photos", { method: "DELETE", json: { prefixes: l.map(x => uid + "/" + x.name) } });
    } catch { /* fotografije nisu presudne */ }
    try { await this.req("/rest/v1/rpc/delete_account", { method: "POST", json: {} }); }
    catch (e) { throw /delete_account|function|404/i.test(e.message) ? new Error("Brisanje računa još nije uključeno u bazi (supabase/delete_account.sql).") : e; }
    this.out();
  },
  // Pregledi oglasa (jednom po oglasu u sesiji; vlasnik se ne broji)
  addView(id) { const k = "vozi_v_" + id; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, 1); } catch { /* bez sessionStorage */ } this.req("/rest/v1/rpc/add_view", { method: "POST", json: { ad: id } }).catch(() => { }); },
  // Poruke
  convs() { return this.req("/rest/v1/conversations?select=*&order=last_at.desc"); },
  async startConv(adId, uid) {
    const ex = await this.req(`/rest/v1/conversations?select=*&ad_id=eq.${adId}&buyer=eq.${uid}`);
    if (ex[0]) return ex[0];
    const r = await this.req("/rest/v1/conversations", { method: "POST", json: { ad_id: adId }, headers: { Prefer: "return=representation" } }).catch(e => { throw new Error(/relation|conversations|does not exist/i.test(e.message) ? "Poruke još nisu uključene u bazi." : e.message); });
    return r[0];
  },
  msgs(c) { return this.req(`/rest/v1/messages?select=*&conv=eq.${c}&order=created_at.asc&limit=500`); },
  async sendMsg(c, body) { return (await this.req("/rest/v1/messages", { method: "POST", json: { conv: c, body }, headers: { Prefer: "return=representation" } }))[0]; },
  markRead(c) { return this.req("/rest/v1/rpc/mark_read", { method: "POST", json: { c } }).catch(() => { }); },
  async bulkAds(rows) { return (await this.req("/rest/v1/ads", { method: "POST", json: rows, headers: { Prefer: "return=representation" } })).map(map); },
  async responses() { try { return await this.req("/rest/v1/rpc/response_stats", { method: "POST", json: {} }); } catch { return []; } },
  async myStats() { try { return await this.req("/rest/v1/rpc/my_ads_stats", { method: "POST", json: {} }); } catch { return []; } },
  reviews(s) { return this.req(`/rest/v1/reviews?seller=eq.${s}&select=*&order=created_at.desc`); },
  async ratings() { try { return await this.req("/rest/v1/reviews?select=seller,stars"); } catch { return []; } },
  async canReview(s) { return !!(await this.req("/rest/v1/rpc/can_review", { method: "POST", json: { s } })); },
  saveReview(seller, stars, body) { return this.req("/rest/v1/reviews?on_conflict=seller,author", { method: "POST", json: { seller, stars, body: body || null }, headers: { Prefer: "resolution=merge-duplicates" } }); },
  delReview(id) { return this.req(`/rest/v1/reviews?id=eq.${id}`, { method: "DELETE" }); },
  report(o) { return this.req("/rest/v1/reports", { method: "POST", json: o }); },
  reports() { return this.req("/rest/v1/reports?select=*&order=created_at.desc&limit=200"); },
  setReport(id, status) { return this.req(`/rest/v1/reports?id=eq.${id}`, { method: "PATCH", json: { status } }); },
  async profiles() { try { return await this.req("/rest/v1/profiles?select=*&or=(biz.eq.true,phone_verified.eq.true)"); } catch { return []; } },
  async myProfile(id) { try { return (await this.req(`/rest/v1/profiles?id=eq.${id}&select=*`))[0] || null; } catch { return null; } },
  saveProfileBiz(id, p) { return this.req("/rest/v1/profiles?on_conflict=id", { method: "POST", json: { id, ...p }, headers: { Prefer: "resolution=merge-duplicates,return=representation" } }); },
  async uploadLogo(uid, dataUrl) { const b = await (await fetch(dataUrl)).blob(), path = `${uid}/logo-${Date.now()}.jpg`; await this.req("/storage/v1/object/ad-photos/" + path, { method: "POST", body: b, headers: { "Content-Type": "image/jpeg" } }); return `${SB}/storage/v1/object/public/ad-photos/${path}`; },
  phoneSend(phone) { return this.req("/auth/v1/user", { method: "PUT", json: { phone } }); },
  phoneVerify(phone, token) { return this.req("/auth/v1/verify", { method: "POST", json: { type: "phone_change", phone, token } }); },
  feature(id, days) { return this.req("/rest/v1/rpc/admin_feature", { method: "POST", json: { ad: id, days } }); },
  payments() { return this.req("/rest/v1/payments?select=*&order=paid_on.desc,created_at.desc&limit=1000"); },
  addPayment(o) { return this.req("/rest/v1/rpc/admin_add_payment", { method: "POST", json: o }); },
  storno(id, on) { return this.req(`/rest/v1/payments?id=eq.${id}`, { method: "PATCH", json: { storno: on } }); },
  showcase(id, days) { return this.req("/rest/v1/rpc/admin_showcase", { method: "POST", json: { ad: id, days } }); },
  verifyPhone(u, on) { return this.req("/rest/v1/rpc/admin_verify_phone", { method: "POST", json: { u, on_: on } }); },
  visits() { return this.req("/rest/v1/rpc/admin_visits", { method: "POST", json: {} }); },
  track(sid, path, ref, mobile) { return fetch(SB + "/rest/v1/rpc/track", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_sid: sid, p_path: path, p_ref: ref, p_mobile: mobile }), keepalive: true }).catch(() => { }); },
  renew(id) { return this.req("/rest/v1/rpc/renew_ad", { method: "POST", json: { ad: id } }); },
  contact(id, kind) { this.req("/rest/v1/rpc/add_contact", { method: "POST", json: { ad: id, kind } }).catch(() => { }); },
  stats(id) { return this.req("/rest/v1/rpc/ad_stats", { method: "POST", json: { ad: id } }); },
  async isAdmin() { try { return !!(await this.req("/rest/v1/rpc/is_admin", { method: "POST", json: {} })); } catch { return false; } },
  adminUsers() { return this.req("/rest/v1/rpc/admin_users", { method: "POST", json: {} }); },
  adminAd(id, o) { return this.req(`/rest/v1/ads?id=eq.${id}`, { method: "PATCH", json: o }); },
  adminBiz(u, ok) { return this.req("/rest/v1/rpc/admin_biz", { method: "POST", json: { u, ok } }); },
  adminStats() { return this.req("/rest/v1/rpc/admin_stats", { method: "POST", json: {} }); },
  adminLog() { return this.req("/rest/v1/admin_log?select=*&order=at.desc&limit=500"); },
  adminBan(u, on) { return this.req("/rest/v1/rpc/admin_ban", { method: "POST", json: { u, on_: on } }); },
  async blocks() { try { return (await this.req("/rest/v1/user_blocks?select=blocked")).map(x => x.blocked); } catch { return []; } },
  block(u, on) { return on ? this.req("/rest/v1/user_blocks", { method: "POST", json: { blocked: u } }) : this.req(`/rest/v1/user_blocks?blocked=eq.${u}`, { method: "DELETE" }); },
  delAd(id) { return this.req(`/rest/v1/ads?id=eq.${id}`, { method: "DELETE" }); },
  async favs() { return (await this.req("/rest/v1/favorites?select=ad_id")).map(x => x.ad_id); },
  fav(id, on) { return on ? this.req(`/rest/v1/favorites?ad_id=eq.${id}`, { method: "DELETE" }) : this.req("/rest/v1/favorites", { method: "POST", json: { ad_id: id } }); },
};
// 1 oglas, 2 oglasa, 5 oglasa, 21 oglas…
const respText = h => "Obično odgovara " + (h < 1 ? "u roku od sat vremena" : h < 6 ? "u roku od nekoliko sati" : h < 24 ? "u roku od jednog dana" : "za nekoliko dana");
const one = n => n % 10 === 1 && n % 100 !== 11;
const few = n => [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100);
const pl = n => `${n} ${one(n) ? "oglas" : "oglasa"}`;
const found = n => `${pl(n)} ${one(n) ? "pronađen" : few(n) ? "pronađena" : "pronađeno"}`;
const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 60000)); if (m < 60) return `prije ${m} min`; const h = Math.round(m / 60); if (h < 24) return `prije ${h} h`; const d = Math.round(h / 24); if (d < 30) return `prije ${d} ${d === 1 ? "dan" : "dana"}`; return new Date(t).toLocaleDateString("hr-HR"); };
// Telefon: "0997418464" -> "099 741 8464"; međunarodni oblik za WhatsApp/Viber
const telD = p => (p || "").replace(/[^\d+]/g, "").replace(/^00/, "+");
const fmtTel = p => { const d = telD(p); const g = (x, n) => [x.slice(0, n), x.slice(n, n + 3), x.slice(n + 3)].filter(Boolean).join(" ");
  if (d.startsWith("+385")) { const r = d.slice(4); return "+385 " + g(r, r.startsWith("1") ? 1 : 2); }
  if (d.startsWith("0")) return g(d, d.startsWith("01") ? 2 : 3); return p; };
const intl = p => { const d = telD(p); return d.startsWith("+") ? d.slice(1) : d.startsWith("0") ? "385" + d.slice(1) : d; };
const title = a => `${a.make} ${a.model}`;
const hash = async s => { try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); } catch { return s; } };

const CSS = `*{box-sizing:border-box}:focus-visible{outline:2px solid var(--brand);outline-offset:2px}html.dark :focus-visible{outline-color:var(--dk-accent)}:root{color-scheme:light;--mut:#62697f;--fs-xs:12px;--fs-sm:14px;--fs-md:16px;--fs-lg:18px;--fs-xl:22px;--fs-2xl:28px;--brand:#2f4cf0;--brand-2:#1b2fc4;--lime:#d4f53c;--ink:#0a0e22;--text:#12152a;--bg:#f4f5f9;--line:#e7e9f0;--grad:linear-gradient(135deg,#3a57ff,#1f35d6);--hdr:radial-gradient(120% 160% at 105% -20%,rgba(64,92,255,.75) 0%,rgba(64,92,255,0) 58%),radial-gradient(90% 120% at -10% 120%,rgba(212,245,60,.10) 0%,rgba(212,245,60,0) 50%),#0a0e22;--tile:radial-gradient(110% 90% at 50% 0%,#26346f 0%,#0f1430 70%);--r:18px;--sh:0 1px 2px rgba(10,14,34,.04),0 8px 24px -8px rgba(10,14,34,.10);--dk-accent:#9db1ff;--dk-bg:#12141c;--dk-surface:#1c1f2b;--dk-surface-2:#262a38}html.dark{--mut:#9aa1b5}body{margin:0;background:var(--bg)}#root{width:100%;max-width:none;text-align:left;border:0;display:block;min-height:0}.app{font-family:'Geist Variable','Segoe UI',system-ui,sans-serif;max-width:480px;margin:0 auto;min-height:100vh;background:var(--bg);color:var(--text);padding-bottom:84px}
.hd{background:var(--hdr);color:#fff;padding:18px 16px 20px}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.logo{font-size:var(--fs-xl);font-weight:800;letter-spacing:-.5px}.logo b{color:var(--lime)}.ib{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
.row{display:flex;gap:8px}.in,.sel,.ta{width:100%;padding:13px 14px;border-radius:12px;border:1.5px solid #e0e4ee;font:inherit;font-size:var(--fs-md);background:#fff;margin-bottom:12px;outline:none}.in:focus,.sel:focus,.ta:focus{border-color:var(--brand)}
.hd .in{border:0;margin:0}.btn{border:0;border-radius:12px;padding:14px;font:inherit;font-weight:700;font-size:var(--fs-md);cursor:pointer;width:100%;background:var(--grad);color:#fff;margin-bottom:10px}
.btn.g{background:#fff;color:#333;border:1.5px solid #e0e4ee}.btn.r{background:#fff;color:#d6203a;border:1.5px solid #f3c1c9}.btn.o{background:var(--lime);color:var(--ink)}.btn{display:flex;align-items:center;justify-content:center;gap:8px}.btn.s{width:auto;padding:12px 18px;margin:0}
.sec{font-size:var(--fs-lg);font-weight:700;padding:16px 16px 8px}.vc{border:0;font:inherit;cursor:pointer;text-align:center;border-radius:16px;background:var(--tile);color:#fff;padding:10px 6px 11px;box-shadow:0 3px 10px rgba(14,20,56,.16);transition:transform .15s}.vc:active{transform:scale(.96)}
.vc .veh{width:100%;height:auto;display:block;margin:0 auto 4px}.vc b{display:block;font-size:var(--fs-xs);font-weight:700;line-height:1.2;min-height:29px;display:flex;align-items:center;justify-content:center}.vc small{display:block;color:#a9b3d6;font-size:var(--fs-xs);margin-top:2px}
.cgrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:0 12px 4px}
.vph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:var(--tile)}.vph .veh{width:72%}
.card{background:#fff;border-radius:18px;margin:0 12px 14px;overflow:hidden;box-shadow:0 4px 16px rgba(20,30,70,.08);position:relative;cursor:pointer;transition:transform .15s}.card:active{transform:scale(.985)}.ph{height:190px;position:relative;background:#f0f4ff;display:flex;align-items:center;justify-content:center;font-size:56px}.ph img{width:100%;height:100%;object-fit:cover}
.cb{padding:12px 14px 14px}.ct{font-weight:700;font-size:var(--fs-md)}.cp{font-weight:800;color:var(--brand);font-size:var(--fs-lg);margin:3px 0 5px}.cm{font-size:var(--fs-xs);color:var(--mut)}.hrt{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.95);color:var(--text);cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center}.hrt.on{color:#e11d48}
.price{position:absolute;left:10px;bottom:10px;background:rgba(255,255,255,.96);color:var(--brand-2);font-weight:800;font-size:var(--fs-md);padding:6px 11px;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.15)}.new{position:absolute;left:10px;top:10px;background:var(--lime);color:var(--ink);font-size:var(--fs-xs);font-weight:800;padding:4px 9px;border-radius:8px;letter-spacing:.5px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}.tags span{display:inline-flex;align-items:center;gap:4px;background:#f1f3f9;color:#4a5170;font-size:var(--fs-xs);font-weight:600;padding:5px 8px;border-radius:8px}
.foot{display:flex;justify-content:space-between;align-items:center;font-size:var(--fs-xs);color:var(--mut);border-top:1px solid #f0f2f7;padding-top:9px}.foot span{display:inline-flex;align-items:center;gap:4px}
.srch{position:relative;flex:1;color:var(--mut)}.srch svg{position:absolute;left:13px;top:50%;transform:translateY(-50%)}.srch .in{padding-left:40px}
.promo{margin:14px 12px 2px;background:#fff;border-radius:16px;padding:14px;display:flex;align-items:center;gap:12px;box-shadow:0 4px 16px rgba(20,30,70,.06);cursor:pointer;border:0;width:calc(100% - 24px);font:inherit;text-align:left}.promo i{width:42px;height:42px;border-radius:12px;background:#f4fccf;color:#6b8a00;display:flex;align-items:center;justify-content:center;flex:none}.promo b{display:block;font-size:var(--fs-sm)}.promo small{color:var(--mut);font-size:var(--fs-xs)}.promo .go{margin-left:auto;color:var(--brand)}
.pad{padding:14px}.chips{display:flex;gap:8px;overflow-x:auto;padding:12px 12px 4px}.chip{white-space:nowrap;padding:8px 14px;border-radius:20px;border:1.5px solid #e0e4ee;background:#fff;font:inherit;font-size:var(--fs-sm);cursor:pointer}.chip.on{background:var(--brand);color:#fff;border-color:var(--brand)}
.box{background:#fff;border-radius:14px;padding:16px;margin-bottom:12px}.lb{font-size:var(--fs-xs);font-weight:700;color:#4a5064;letter-spacing:1px;margin-bottom:6px;display:block}.bt{font-size:var(--fs-sm);font-weight:700;color:var(--brand);text-transform:uppercase;margin-bottom:12px}
.err{color:#d6203a;font-size:var(--fs-sm);margin:-6px 0 12px}.nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:#fff;border-top:1px solid var(--line);display:flex;align-items:center;height:calc(64px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px);z-index:50}
.ni{flex:1;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;font-size:var(--fs-xs);color:var(--mut);cursor:pointer}.ni.on{color:var(--brand);font-weight:700}.ni span{display:flex;height:24px;align-items:center}.plus{width:54px;height:54px;border-radius:18px;border:0;background:var(--lime);color:var(--ink);margin-top:-20px;box-shadow:0 6px 16px rgba(160,190,20,.45);cursor:pointer;display:flex;align-items:center;justify-content:center}
.toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:var(--text);color:#fff;padding:12px 18px;border-radius:12px;font-size:var(--fs-sm);z-index:99;max-width:90%}
.gal{width:100%;height:240px;background:#e8ecf7;display:flex;align-items:center;justify-content:center;font-size:80px}.gal img{width:100%;height:100%;object-fit:cover}.th{display:flex;gap:6px;padding:8px;overflow-x:auto;background:#fff}.th img{width:64px;height:48px;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid transparent}.th img.on{border-color:var(--brand)}
.sp{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sp div{background:#f6f7fb;border-radius:10px;padding:10px}.sp small{display:block;color:var(--mut);font-size:var(--fs-xs)}.sp b{font-size:var(--fs-sm)}.pg{display:flex;gap:8px;flex-wrap:wrap}.pg div{position:relative}.pg img{width:78px;height:78px;object-fit:cover;border-radius:10px}.pg button{position:absolute;top:-6px;right:-6px;border:0;background:#d6203a;color:#fff;border-radius:50%;width:22px;height:22px;cursor:pointer}
.add{width:78px;height:78px;border:2px dashed #ccd3e8;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#99a;font-size:var(--fs-2xl);cursor:pointer}.seg{display:flex;background:#eef0f5;border-radius:12px;padding:4px;gap:4px}.seg button{flex:1;border:0;background:none;border-radius:9px;padding:10px 4px;font:inherit;font-size:var(--fs-sm);font-weight:600;color:#5a6078;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}.seg button.on{background:#fff;color:var(--text);box-shadow:0 1px 4px rgba(0,0,0,.08)}
.app a{color:inherit;text-decoration:none}a.btn{display:flex}
.gb{position:absolute;top:12px;background:rgba(14,17,32,.55)!important;backdrop-filter:blur(6px)}.gb.fav{color:#ff4d6d}.gact{position:absolute;top:12px;right:12px;display:flex;gap:8px}.gact .gb{position:static}
.gwrap{position:relative}.gcnt{position:absolute;right:12px;bottom:12px;background:rgba(14,17,32,.6);color:#fff;font-size:var(--fs-xs);font-weight:700;padding:4px 9px;border-radius:20px}
.gal.is-sold img,.gal.is-sold .vph,.card.is-sold .ph>img,.card.is-sold .vph{filter:grayscale(.7);opacity:.75}.new.sold{background:var(--text)!important;color:#fff!important}
.soldb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-8deg);background:#d6203a;color:#fff;font-weight:800;letter-spacing:2px;padding:8px 18px;border-radius:10px;display:flex;align-items:center;gap:8px;box-shadow:0 6px 20px rgba(0,0,0,.3)}
.note{display:flex;gap:10px;align-items:flex-start;background:#fff3f4;color:#8a1c2b;border-radius:14px;padding:12px 14px;margin-bottom:12px;font-size:var(--fs-sm);line-height:1.45}.note.safe{background:#eef7ee;color:#235a2c}.note.safe b{display:block;margin-bottom:2px}
.sp div{display:flex;align-items:center;gap:10px}.si{width:34px;height:34px;border-radius:10px;background:#e6ebff;color:var(--brand);display:flex;align-items:center;justify-content:center;flex:none}
.desc{white-space:pre-wrap;line-height:1.55;font-size:var(--fs-sm)}.desc.clamp{display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.lnk{border:0;background:none;color:var(--brand);font:inherit;font-weight:700;font-size:var(--fs-sm);cursor:pointer;display:flex;align-items:center;gap:4px;padding:10px 0 0}.lnk.red{color:#d6203a;margin:4px auto 0;padding:6px}
.gal.gtrack{display:flex;justify-content:flex-start;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.gal.gtrack::-webkit-scrollbar{display:none}.gal.gtrack img{flex:0 0 100%;width:100%;height:100%;object-fit:cover;scroll-snap-align:center;cursor:zoom-in}
button.cb2{border:0;font:inherit;cursor:pointer}.cbar .cb2.wa,.cbar .cb2.vb,.cbar .cb2.ms{flex:0 0 66px;padding:7px 6px}.cb2.ms{flex-direction:column;gap:2px;background:#eef8c4;color:#3d5a00}html.dark .cb2.ms{background:#2b3312!important;color:var(--lime)!important}
.fbtn{flex:none;display:flex;align-items:center;gap:6px;border:1.5px solid #e0e4ee;background:#fff;border-radius:12px;padding:0 14px;font:inherit;font-weight:700;font-size:var(--fs-sm);color:#2b3142;cursor:pointer;margin-bottom:12px}.fbtn.on{border-color:var(--ink)}.fbtn em{font-style:normal;background:var(--lime);color:var(--ink);border-radius:10px;padding:1px 7px;font-size:var(--fs-xs)}
.fgrid{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.fl span{display:block;font-size:var(--fs-xs);font-weight:700;color:#7a8194;letter-spacing:.5px;margin-bottom:4px;text-transform:uppercase}.fl .sel,.fl .in{margin-bottom:10px}
.ni>span{position:relative}.nb{position:absolute;top:-4px;right:-10px;font-style:normal;background:#d6203a;color:#fff;font-size:var(--fs-xs);font-weight:800;border-radius:10px;padding:1px 5px;min-width:17px;text-align:center;border:2px solid #fff}
html.dark .fbtn{background:var(--dk-surface);border-color:#2a2f40;color:#e6e8f0}html.dark .fbtn.on{border-color:var(--lime)}html.dark .fl span{color:var(--mut)}html.dark .nb{border-color:#181b25}
.seller{display:flex;align-items:center;gap:12px}.seller b{display:block;font-size:var(--fs-md)}.seller small{color:var(--mut);font-size:var(--fs-xs)}.av{width:48px;height:48px;border-radius:50%;background:var(--grad);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}
.rail2{display:flex;gap:10px;overflow-x:auto;margin:0 -14px;padding:0 14px 14px;scrollbar-width:none}.rail2::-webkit-scrollbar{display:none}
.mc{flex:0 0 46%;background:#fff;border-radius:14px;overflow:hidden;cursor:pointer;box-shadow:0 3px 12px rgba(20,30,70,.07)}.mph{height:100px}.mph img{width:100%;height:100%;object-fit:cover}.mph .vph .veh{width:80%}.mb{padding:9px 10px 11px}.mb b{display:block;color:var(--brand);font-size:var(--fs-md)}.mb span{display:block;font-size:var(--fs-sm);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mb small{color:var(--mut);font-size:var(--fs-xs)}
.cbar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-top:1px solid var(--line);z-index:50}
.cb2{border-radius:14px;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:700;font-size:var(--fs-md);padding:13px 10px}.cb2 small{font-size:var(--fs-xs);font-weight:700}.cb2.wa,.cb2.vb{flex-direction:column;gap:2px;padding:7px 12px;flex:0 0 76px}.cb2.wa{background:#e3f8ea;color:#128c4a!important}.cb2.vb{background:#efeafe;color:#6a4fd8!important}.cb2.call{flex:1;background:var(--grad);color:#fff!important}
.cards.mine{margin:0 -12px}.h1{font-size:var(--fs-xl);font-weight:700}.h1s{font-size:var(--fs-sm);opacity:.8;margin:4px 0 14px}.dtop{display:none}
@media (min-width:900px){
.app.wide{max-width:none;padding-bottom:40px}
.wide .dtop{display:block;position:sticky;top:0;z-index:60;background:var(--hdr);color:#fff;box-shadow:0 2px 12px rgba(14,20,56,.15)}
.dti{display:flex;align-items:center;gap:22px;height:66px;padding:0 max(24px,calc(50% - 600px))}.dti .logo{border:0;background:none;color:#fff;font:inherit;font-size:var(--fs-2xl);font-weight:800;cursor:pointer;padding:0}
.dsr{flex:1;max-width:420px;color:#7d849a}.dsr .in{margin:0;padding:10px 14px 10px 40px;border:0;border-radius:12px}
.dti nav{display:flex;gap:4px;margin-left:auto}.dti nav button{border:0;background:none;color:rgba(255,255,255,.82);font:inherit;font-size:var(--fs-sm);font-weight:600;padding:9px 12px;border-radius:10px;cursor:pointer;display:flex;align-items:center;gap:7px;position:relative}.dti nav button:hover{background:rgba(255,255,255,.12);color:#fff}.dti nav button.on{background:rgba(255,255,255,.18);color:#fff}
.dti nav em{font-style:normal;background:var(--lime);color:var(--ink);font-size:var(--fs-xs);font-weight:800;border-radius:10px;padding:1px 6px}.dti .btn.o{width:auto;margin:0;padding:11px 18px}
.wide .wrap{padding-left:max(24px,calc(50% - 600px));padding-right:max(24px,calc(50% - 600px))}
.wide .hd{padding-left:max(24px,calc(50% - 600px));padding-right:max(24px,calc(50% - 600px))}
.wide .hero{padding-top:56px;padding-bottom:64px;background:var(--hdr)}.wide .hero .top{display:none}.wide .hero .h1{font-size:44px;letter-spacing:-1px}.wide .hero .h1s{font-size:var(--fs-lg);margin:8px 0 26px}.wide .hero .row{max-width:680px}.wide .hero .in{padding:16px 16px 16px 44px;font-size:var(--fs-md)}.wide .hero .btn.s{padding:0 34px}
.wide .sec{font-size:var(--fs-xl);padding:30px 0 14px}
.wide .cgrid{grid-template-columns:repeat(6,1fr);gap:14px;padding:0}.wide .vc{padding:16px 10px 16px}.wide .vc b{font-size:var(--fs-sm)}.wide .vc small{font-size:var(--fs-xs)}.wide .vc:hover{transform:translateY(-3px)}
.wide .promo{width:100%;margin:22px 0 0;padding:18px 22px}.wide .promo b{font-size:var(--fs-md)}
.wide .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:18px}.wide .cards .card{margin:0;transition:transform .15s,box-shadow .15s}.wide .cards .card:hover{transform:translateY(-3px);box-shadow:0 10px 26px rgba(20,30,70,.14)}
.wide .slay{display:grid;grid-template-columns:290px 1fr;gap:26px;align-items:start;padding-top:22px}.wide .filt{position:sticky;top:86px;background:#fff;border-radius:18px;padding:8px 4px 6px}.wide .filt .chips{flex-wrap:wrap;overflow:visible}.wide .filt .row{flex-direction:column;gap:0}
.wide .dlay{display:grid;grid-template-columns:1fr 380px;gap:26px;align-items:start;padding-top:24px}.wide .dmain{min-width:0}.wide .dside{position:sticky;top:86px;min-width:0}.wide .gwrap{margin-bottom:16px;position:relative}.wide .th+.box{margin-top:0}.wide .dside .box,.wide .dmain .box{border-radius:18px}
.wide .gwrap{position:relative;border-radius:18px;overflow:hidden}.wide .gal{height:480px}.wide .th{background:none;padding:10px 0 14px}.wide .th img{width:86px;height:62px}.wide .dmain .rail2{margin:0;padding:0 0 10px}.wide .mc{flex:0 0 220px}
.dcon{display:flex;flex-direction:column;gap:8px;margin-top:14px}.dcon .row{gap:8px}.dcon .cb2{flex:1}.dcon .cb2.wa,.dcon .cb2.vb{flex:1;flex-direction:row;gap:8px;padding:12px}
.wide .prof{max-width:none}.wide .prof>.box,.wide .prof>.btn{max-width:640px}.wide .cards.mine{margin:0 0 16px}
.wide .ahd .top{visibility:hidden}.wide .authw{max-width:460px;margin:-30px auto 0}.wide .afoot{padding-bottom:40px}
.wide .toast{bottom:30px}
}
.empty{text-align:center;padding:60px 20px;color:var(--mut)}.empty div{width:76px;height:76px;border-radius:50%;background:#eef1ff;color:var(--brand);display:flex;align-items:center;justify-content:center;margin:0 auto 14px}.mi{background:#fff;border-radius:12px;padding:16px;margin-bottom:10px;display:flex;gap:12px;align-items:center;font-weight:600;cursor:pointer;border:0;width:100%;font:inherit}
.ahd{padding:14px 16px 50px}.ahd .top{margin:0}.ahd .logo{font-size:var(--fs-xl)}
.authw{background:#fff;margin:-34px 12px 0;border-radius:22px;padding:6px 22px 24px;box-shadow:0 10px 30px rgba(20,30,70,.08);position:relative}
.atabs{display:flex;border-bottom:1.5px solid #e6e9f0;margin:0 0 22px}.atabs button{flex:1;border:0;background:none;font:inherit;font-weight:700;font-size:var(--fs-md);color:var(--mut);padding:16px 0 13px;cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-1.5px}.atabs button.on{color:var(--ink);border-color:var(--ink)}
.ah{font-size:var(--fs-2xl);font-weight:800;margin:6px 0 6px;letter-spacing:-.5px;color:var(--ink);line-height:1.15}.asub{color:#5b6275;margin:0 0 22px;font-size:var(--fs-md);line-height:1.45}
.af{position:relative}.af>svg{position:absolute;left:15px;top:16px;color:var(--mut);pointer-events:none}.af .in{padding:16px 16px;font-size:var(--fs-md);border-radius:14px}.af input[type=password],.af input[autocomplete$=password]{padding-right:48px}.af .eye{position:absolute;right:6px;top:8px;border:0;background:none;padding:8px;color:var(--mut);cursor:pointer;display:flex}
.btn.ab{background:var(--lime);color:var(--ink);display:flex;align-items:center;justify-content:center;gap:8px;padding:16px;font-size:var(--fs-md);margin-top:6px;border-radius:14px}.btn.ab:disabled{opacity:.6}
.alink{border:0;background:none;font:inherit;color:var(--brand);font-weight:700;cursor:pointer;padding:0}.authw>.alink{display:block;margin:18px auto 2px;font-size:var(--fs-md)}
.anote{font-size:var(--fs-xs);color:#7a8194;margin:2px 0 14px;line-height:1.45}
.afoot{text-align:center;padding:22px 16px 110px;color:#5b6275;font-size:var(--fs-md);display:flex;flex-direction:column;gap:18px;align-items:center}
.abrowse{border:0;background:none;font:inherit;font-weight:600;color:#3a4156;display:flex;gap:8px;align-items:center;cursor:pointer;font-size:var(--fs-md)}
.lsheet{position:fixed;inset:0;z-index:80;background:var(--bg);overflow:auto}.lsh{position:sticky;top:0;display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--hdr);color:#fff;font-size:var(--fs-lg)}.lsheet .legal{padding-bottom:40px}html.dark .lsheet{background:var(--dk-bg)}html.dark .lsh{background:var(--dk-surface)}.adel{display:flex;align-items:center;justify-content:center;gap:6px;margin:4px auto 10px;border:0;background:none;font:inherit;font-size:var(--fs-sm);color:var(--mut);cursor:pointer;padding:8px}.delbox{border:1.5px solid #f3c2ca}.delbox p{font-size:var(--fs-sm);color:#5b6275;margin:6px 0 14px;line-height:1.45}.btn.delyes{background:#d6203a;color:#fff}html.dark .delbox{border-color:#5a2630!important}html.dark .delbox p{color:#9aa1b5}.aor{display:flex;align-items:center;gap:12px;color:var(--mut);font-size:var(--fs-sm);margin:20px 0 14px}.aor:before,.aor:after{content:"";flex:1;height:1px;background:#e6e9f0}.agoog{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;padding:15px;border:1.5px solid #dfe3ec;border-radius:14px;background:#fff;font:inherit;font-weight:700;font-size:var(--fs-md);color:#1f2433;cursor:pointer}html.dark .agoog{background:var(--dk-bg)!important;border-color:#2a2f40!important;color:#fff!important}html.dark .aor:before,html.dark .aor:after{background:#2a2f40}.acheck{display:flex;gap:10px;align-items:center;font-size:var(--fs-md);margin:4px 0 10px;cursor:pointer}.acheck input{width:22px;height:22px;accent-color:var(--ink);margin:0;flex:none}.alegal{font-size:var(--fs-sm);color:var(--mut)}.alegal .alink{font-weight:600}.anote .alink{font-size:inherit}.aok{width:62px;height:62px;border-radius:50%;background:#eef8c4;color:#4d6100;display:flex;align-items:center;justify-content:center;margin:22px 0 8px}`;

// Adrese ekrana (/oglas/123) – da tipka natrag i dijeljeni linkovi rade (Netlify: public/_redirects)
const ROUTES = { home: "", trazi: "trazi", ad: "oglas", oglas: "predaj", uredi: "uredi", auth: "prijava", lozinka: "nova-lozinka", privatnost: "privatnost", uvjeti: "uvjeti", prodavac: "prodavac", poruke: "poruke", razgovor: "razgovor", favoriti: "favoriti", profil: "profil", admin: "admin", statistika: "statistika", savjeti: "savjeti", usporedi: "usporedi", trgovci: "trgovci", cjenik: "cjenik", marke: "marke", pretraga: "pretraga" };
const BACK = Object.fromEntries(Object.entries(ROUTES).map(([k, v]) => [v, k]));
// Adresa oglasa s nazivom vozila (bolje za Google i dijeljenje): /oglas/skoda-octavia-2022-osijek-<id>
const SLUG = {}, UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const toPath = ({ n, id }) => "/" + ROUTES[n] + (id && n !== "home" ? "/" + (n === "ad" && SLUG[id] && UUID.test(id) ? SLUG[id] + "-" : "") + encodeURIComponent(id) : "");
// Stari linkovi s #/ (npr. #/oglas/123) i dalje rade
const fromPath = () => { const old = /^#\//.test(location.hash) ? location.hash.slice(1) : ""; const [p, id] = (old || location.pathname).replace(/^\/+/, "").split("/"); const n = BACK[p || ""]; let d = id ? decodeURIComponent(id) : undefined; if (n === "ad" && d && UUID.test(d)) d = d.match(UUID)[0]; return n ? { n, id: d } : { n: "home" }; };
history.scrollRestoration = "manual";
// Link iz emaila (#access_token=…&type=recovery ili #error=…) – pročitaj prije nego se adresa zamijeni
// Pretraga iz adrese, npr. /trazi?fuel=Dizel&pmax=25000 (popularne pretrage, Google)
const QS = location.pathname.startsWith("/trazi") ? Object.fromEntries(new URLSearchParams(location.search)) : {};
const LINK = /(access_token|error_description)=/.test(location.hash) ? Object.fromEntries(new URLSearchParams(location.hash.replace(/^#\/?/, ""))) : null;

export default function App() {
  // Zadnji popis oglasa pamti se na uređaju: pri ponovnom otvaranju prikazuje se odmah, a svježi stižu u pozadini
  const [ads, setAds] = useState(() => (ls.get("vozi_ads", null)?.rows || []).map(map));
  const [me, setMe] = useState(() => sb.session()?.me || null);
  // Tema: "auto" prati postavke mobitela, "light"/"dark" ručno
  const [theme, setTheme] = useState(() => ls.get("vozi_theme", "auto"));
  const [sysDark, setSysDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches || false);
  useEffect(() => { const m = window.matchMedia?.("(prefers-color-scheme: dark)"); if (!m) return; const h = e => setSysDark(e.matches); m.addEventListener("change", h); return () => m.removeEventListener("change", h); }, []);
  // Široki ekran (računalo, tablet položen): web raspored
  const [wide, setWide] = useState(() => window.matchMedia?.("(min-width: 900px)").matches || false);
  useEffect(() => { const m = window.matchMedia?.("(min-width: 900px)"); if (!m) return; const h = e => setWide(e.matches); m.addEventListener("change", h); return () => m.removeEventListener("change", h); }, []);
  const dark = theme === "dark" || (theme === "auto" && sysDark);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#12141c" : "#2952e3"); }, [dark]);
  const pickTheme = t => { setTheme(t); ls.set("vozi_theme", t); };
  const [favs, setFavs] = useState([]); const [ext, setExt] = useState({});
  useEffect(() => { sb.providers().then(setExt); }, []); 
  const [view, setView] = useState(() => { const v = history.state?.view || fromPath(); history.replaceState({ ...history.state, view: v, idx: history.state?.idx || 0 }, "", toPath(v)); return v; });
  const [loaded, setLoaded] = useState(() => !!ls.get("vozi_ads", null)?.rows?.length);
  useEffect(() => setViewHandler(st => { const v = st?.view || fromPath(); setView(v); const y = st?.y || 0; requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y))); }), []);
  const [q, setQ] = useState(QS.q || ""); const [cat, setCat] = useState(+QS.cat || 0); const [sort, setSort] = useState("new"); const [body, setBody] = useState(QS.body || "");
  // Filteri pretrage
  const F0 = { make: "", model: "", pmin: "", pmax: "", ymin: "", ymax: "", kmax: "", fuel: "", gear: "", drive: "", cond: "", city: "", ksmin: "", color: "", noacc: "", service: "", war: "", eco: "", dmg: "", biz: "" };
  const [fl, setFl] = useState(() => ({ ...F0, ...Object.fromEntries(Object.entries(QS).filter(([k]) => k in F0)) }));
  // Pretraga s unaprijed zadanim filterima (brza pretraga, popularne pretrage, gradovi, marke)
  const searchWith = (o = {}) => { setQ(""); setCat(o.cat || 0); setBody(o.body || ""); setFl({ ...F0, ...Object.fromEntries(Object.entries(o).filter(([k]) => k in F0)) }); go("trazi"); }; const setF = (k, v) => setFl(o => ({ ...o, [k]: v })); const [fOpen, setFOpen] = useState(false);
  const [lv, setLv] = useState(() => localStorage.getItem("vozi_view") || "list"); const setView2 = x => { setLv(x); localStorage.setItem("vozi_view", x); };
  // Odabir prijedloga iz trake za pretragu postavlja filter umjesto teksta
  const pickSug = s => { setQ(""); if (s.t === "city") setFl(o => ({ ...o, city: s.city })); else { if (cat !== s.cat) { setCat(s.cat); if (s.cat !== 1) setBody(""); } setFl(o => ({ ...o, make: s.make, model: s.model || "" })); } };
  const openF = () => { const k = openLayer(() => setFOpen(false)); setFOpen({ k }); }; const closeF = () => { if (fOpen) closeLayer(fOpen.k); setFOpen(false); };
  const nF = Object.values(fl).filter(Boolean).length;
  const [toast, setToast] = useState(""); const tm = useRef();
  const say = m => { setToast(m); clearTimeout(tm.current); tm.current = setTimeout(() => setToast(""), 2400); };
  // Novi ekran = novi unos u povijesti (replace: zamijeni trenutni, npr. nakon objave)
  const go = (n, id, replace) => unwind(() => {
    const v = { n, id }, st = history.state || {}, cur = st.view || {};
    if (replace || (cur.n === n && cur.id === id)) history.replaceState({ ...st, layer: 0, view: v }, "", toPath(v));
    else { history.replaceState({ ...st, y: window.scrollY }, ""); history.pushState({ view: v, idx: (st.idx || 0) + 1 }, "", toPath(v)); }
    setView(v); window.scrollTo(0, 0);
  });
  // Korak natrag kao tipka natrag; ako je link otvoren izravno, idi na zamjenski ekran
  const goBack = (n = "home", id) => unwind(() => (history.state?.idx > 0 ? history.back() : go(n, id, true)));
  const loadAds = async () => {
    try {
      const rows = await sb.adsRaw(); setAds(rows.map(map));
      const top = rows.filter(x => !x.hidden_at).slice(0, 300); // do ~300 najnovijih; ako nema mjesta, bez opisa
      if (!ls.set("vozi_ads", { t: Date.now(), rows: top })) ls.set("vozi_ads", { t: Date.now(), rows: top.map(x => ({ ...x, descr: "" })) });
    } catch { if (!ads.length) say("Ne mogu učitati oglase."); } finally { setLoaded(true); }
  };
  const loadFavs = async () => { if (!sb.session()) return setFavs([]); try { setFavs(await sb.favs()); } catch { } };
  useEffect(() => { loadAds(); }, []);
  useEffect(() => { loadFavs(); }, [me?.id]);
  // Razgovori: učitaj pri prijavi, svakih 30 s i kad se aplikacija vrati u prvi plan (stanje se mijenja samo ako ima novosti)
  const [convs, setConvs] = useState([]); const [convLoaded, setConvLoaded] = useState(false); const convKey = useRef("");
  const loadConvs = async () => { if (!sb.session()) { convKey.current = ""; setConvs([]); return; } try { const c = await sb.convs(); const k = JSON.stringify(c); if (k !== convKey.current) { convKey.current = k; setConvs(c); } } catch { /* tablica možda još ne postoji */ } finally { setConvLoaded(true); } };
  useEffect(() => { loadConvs(); if (!me) return; const t = setInterval(() => !document.hidden && loadConvs(), 30000); const f = () => !document.hidden && loadConvs(); document.addEventListener("visibilitychange", f); return () => { clearInterval(t); document.removeEventListener("visibilitychange", f); }; }, [me?.id]);
  // Javni profili (autokuće, potvrđen telefon)
  const [profs, setProfs] = useState({}); const [myProf, setMyProf] = useState(null);
  const loadProfs = () => sb.profiles().then(l => setProfs(Object.fromEntries(l.map(x => [x.id, { ...x, bizReq: !!x.biz, biz: !!x.biz && !!x.biz_ok }])))); // autokuća tek nakon odobrenja
  useEffect(() => { loadProfs(); }, []);
  useEffect(() => { if (me) sb.myProfile(me.id).then(setMyProf); else setMyProf(null); }, [me?.id]);
  // Kopiranje oglasa: novi oglas s podacima postojećeg (bez VIN-a, jer je drugo vozilo)
  const [copySrc, setCopySrc] = useState(null);
  useEffect(() => { if (view.n !== "oglas") setCopySrc(null); }, [view.n]);
  const copyAd = a => { setCopySrc({ ...a, details: { ...(a.details || {}), vin: "" } }); go("oglas"); say("Kopija oglasa – promijeni što treba i objavi"); };
  // Podsjetnik na istek: vlastiti oglasi koji ističu za 3 dana ili su istekli u zadnjih 30 dana
  const [expX, setExpX] = useState(() => ls.get("vozi_exp_x", {}));
  const today = new Date().toDateString();
  const expiring = me ? ads.filter(a => a.owner === me.id && !a.sold && a.expires && a.expires - Date.now() < 3 * 864e5 && Date.now() - a.expires < 30 * 864e5).sort((x, y) => x.expires - y.expires) : [];
  const expShow = expiring.filter(a => expX[a.id] !== today);
  const hideExp = id => { const n = { ...expX, [id]: today }; setExpX(n); ls.set("vozi_exp_x", n); };
  const renewAd = async a => { try { const e = await sb.renew(a.id); setAds(x => x.map(y => y.id === a.id ? { ...y, expires: new Date(e).getTime(), expired: false } : y)); say("Oglas je obnovljen na 60 dana ✅"); } catch (e) { say(e.message); } };
  const ExpBanner = () => expShow.length > 0 && <div className="expb">{expShow.slice(0, 3).map(a => { const d = Math.ceil((a.expires - Date.now()) / 864e5);
    return <div key={a.id} className={a.expired ? "x" : ""}><Ic n="clock" s={20} /><span onClick={() => go("ad", a.id)}><b>{title(a)}</b><small>{a.expired ? "Istekao – kupci ga ne vide. Bez obnove briše se nakon 6 mjeseci." : d <= 1 ? "Oglas ističe danas ili sutra" : `Oglas ističe za ${d} dana`}</small></span><button className="go" onClick={() => renewAd(a)}>Obnovi</button><button className="cl" aria-label="Podsjeti me sutra" onClick={() => hideExp(a.id)}><Ic n="x" s={16} /></button></div>; })}</div>;
  // Kad stignu oglasi, upiši čitljivu adresu otvorenog oglasa
  useEffect(() => { ads.forEach(a => { SLUG[a.id] = adSlug(a); }); const st = history.state || {}; if (st.view?.n === "ad" && location.pathname !== toPath(st.view)) history.replaceState(st, "", toPath(st.view)); }, [ads]);
  // Usporedba vozila (do 3 oglasa, pamti se na uređaju)
  const [cmp, setCmp] = useState(() => ls.get("vozi_cmp", []));
  const saveCmp = l => { setCmp(l); ls.set("vozi_cmp", l); };
  const toggleCmp = id => { if (cmp.includes(id)) return saveCmp(cmp.filter(x => x !== id)); if (cmp.length >= 3) return say("Usporediti možeš najviše 3 vozila"); saveCmp([...cmp, id]); say(cmp.length ? "Dodano u usporedbu" : "Dodano u usporedbu – dodaj još jedno vozilo"); };
  // Brzina odgovora prodavača (medijan, iz zadnjih razgovora)
  const [resp, setResp] = useState({});
  useEffect(() => { sb.responses().then(l => setResp(Object.fromEntries(l.map(x => [x.seller, +x.hours])))); }, []);
  // Ocjene prodavača
  const [rates, setRates] = useState({}); const [rv, setRv] = useState(null); const [rvStamp, setRvStamp] = useState(0);
  const loadRates = () => sb.ratings().then(l => { const m = {}; l.forEach(r => { const x = m[r.seller] || (m[r.seller] = { t: 0, n: 0 }); x.t += r.stars; x.n++; }); Object.values(m).forEach(x => { x.avg = x.t / x.n; }); setRates(m); });
  useEffect(() => { loadRates(); }, []);
  const openRv = async o => { if (!me) return go("auth"); let mine = o.mine; if (mine === undefined) { try { mine = (await sb.reviews(o.seller)).find(r => r.author === me.id); } catch { /* bez postojeće */ } } const k = openLayer(() => setRv(null)); setRv({ ...o, mine, k }); };
  const closeRv = () => { if (rv) closeLayer(rv.k); setRv(null); };
  // Prijava oglasa ili korisnika
  const [rep, setRep] = useState(null);
  const openRep = o => { if (!me) { say("Prijavi se da pošalješ prijavu."); return go("auth"); } const k = openLayer(() => setRep(null)); setRep({ ...o, k }); };
  const closeRep = () => { if (rep) closeLayer(rep.k); setRep(null); };
  const [feat, setFeat] = useState(false);
  const openFeat = a => { const k = openLayer(() => setFeat(false)); setFeat({ k, a }); };
  const closeFeat = () => { if (feat) closeLayer(feat.k); setFeat(false); };
  // Statistika posjeta: bez kolačića i bez IP adrese, samo nasumični broj sesije
  useEffect(() => {
    let sid = sessionStorage.getItem("vozi_sid"); const first = !sid;
    if (!sid) { sid = Math.random().toString(36).slice(2, 12); sessionStorage.setItem("vozi_sid", sid); }
    let ref = ""; if (first) { try { const h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (h && h !== location.hostname) ref = h; } catch { /* bez izvora */ } }
    sb.track(sid, location.pathname, ref, matchMedia("(max-width: 899px)").matches);
  }, [view.n, view.id]);
  // Instalacija aplikacije (Android: gumb; iPhone: upute)
  useEffect(() => { navigator.serviceWorker?.register("/sw.js").catch(() => { }); }, []);
  // Obrazac za oglas učita se u pozadini kad je preglednik slobodan, da se otvori odmah
  useEffect(() => { const f = () => import("./PostForm.jsx"); const id = window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 2500); return () => window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id); }, []);
  // Administrator i blokirani korisnici
  const [isAdmin, setIsAdmin] = useState(false), [blocks, setBlocks] = useState([]);
  useEffect(() => { if (!me) { setIsAdmin(false); setBlocks([]); return; } sb.isAdmin().then(setIsAdmin); sb.blocks().then(setBlocks); }, [me?.id]);
  const adminShowcase = async (a, days) => { try { const t = await sb.showcase(a.id, days); setAds(x => x.map(y => y.id === a.id ? { ...y, showcase: !!t, showcaseUntil: t ? new Date(t).getTime() : 0 } : y)); say(days ? `Oglas je na naslovnici ${days} dana` : "Oglas je maknut s naslovnice"); } catch (e) { say(e.message); } };
  // Moderacija: uklanjanje (skrivanje) s razlogom, vraćanje i provjera oglasa
  const adminSet = async (a, o, msg) => { try { await sb.adminAd(a.id, o); const c = {}; if ("hidden_at" in o) { c.hidden = !!o.hidden_at; c.hiddenReason = o.hidden_reason || ""; } if ("reviewed_at" in o) c.reviewed = !!o.reviewed_at; setAds(x => x.map(y => y.id === a.id ? { ...y, ...c } : y)); if (msg) say(msg); } catch (e) { say(e.message); throw e; } };
  const [hide, setHide] = useState(null);
  const openHide = a => { openLayer(() => setHide(null)); setHide(a); };
  const closeHide = () => { if (hide) closeLayer(); setHide(null); };
  const adminFeature = async (a, days) => { try { const t = await sb.feature(a.id, days); setAds(x => x.map(y => y.id === a.id ? { ...y, featured: !!t, featuredUntil: t ? new Date(t).getTime() : 0 } : y)); say(days ? `Oglas je istaknut ${days} dana ⭐` : "Isticanje je uklonjeno"); } catch (e) { say(e.message); } };
  const blockUser = async (u, on) => { try { await sb.block(u, on); setBlocks(x => on ? [...x, u] : x.filter(y => y !== u)); say(on ? "Korisnik je blokiran" : "Korisnik je odblokiran"); } catch (e) { say(e.message); } };
  // Javni oglasi: bez isteklih
  const live = useMemo(() => ads.filter(a => !a.expired && !a.hidden), [ads]);
  // Naslov kartice preglednika (i za Google) prema stranici
  useEffect(() => {
    const T = { trazi: "Pretraga vozila", favoriti: "Moji favoriti", poruke: "Poruke", profil: "Moj profil", oglas: "Predaj oglas", auth: "Prijava", privatnost: "Politika privatnosti", uvjeti: "Uvjeti korištenja", admin: "Administracija", usporedi: "Usporedba vozila", trgovci: "Autokuće i trgovci", cjenik: "Cjenik oglasa", marke: "Sve marke automobila", pretraga: "Pretraga vozila", savjeti: view.id ? (GUIDES.find(g => g.slug === view.id)?.title || "Savjeti") : "Savjeti za kupce i prodavače" };
    const a = view.n === "ad" && ads.find(x => String(x.id) === String(view.id));
    const sel = view.n === "prodavac" && ads.find(x => String(x.owner) === String(view.id));
    document.title = a ? `${title(a)} ${a.year || ""} – ${eur(a.price)} | Vozi.hr` : sel ? `${sel.ownerName || "Prodavač"} – oglasi | Vozi.hr` : view.n === "trazi" && (fl.make || fl.city) ? `${[fl.make, fl.model].filter(Boolean).join(" ") || "Vozila"}${fl.city ? " – " + fl.city : ""}: rabljena i nova vozila | Vozi.hr`: T[view.n] ? T[view.n] + " | Vozi.hr" : "Vozi.hr – Rabljeni automobili i vozila, besplatni oglasi";
  }, [view, ads, fl.make, fl.model, fl.city]);
  // Obavijest u aplikaciji kad stigne nova poruka
  const seenMsg = useRef(null);
  useEffect(() => {
    if (!me) { seenMsg.current = null; return; }
    const inc = convs.filter(c => c.last_sender && c.last_sender !== me.id && (c.buyer === me.id ? c.buyer_read : c.seller_read) < c.last_at);
    const latest = inc.reduce((m, c) => (c.last_at > (m?.last_at || "") ? c : m), null);
    if (seenMsg.current !== null && latest && latest.last_at > seenMsg.current && !(view.n === "razgovor" && String(view.id) === String(latest.id))) {
      const who = latest.buyer === me.id ? latest.seller_name : latest.buyer_name;
      say("💬 Nova poruka od " + (who || "korisnika") + ": " + (latest.last_text || "").slice(0, 60));
    }
    if (convLoaded) seenMsg.current = latest?.last_at || seenMsg.current || "";
  }, [convs, convLoaded]);
  const nUnread = me ? convs.filter(c => unread(c, me)).length : 0;
  // Fotografije preko cijelog ekrana (tipka natrag zatvara)
  const [lb, setLb] = useState(null);
  const openLb = o => { setLb(o); openLayer(() => setLb(null)); }, closeLb = () => { setLb(null); closeLayer(); };
  useEffect(() => { if (me) sb.refreshMe().then(m => m && setMe(m)).catch(() => { }); }, []);
  useEffect(() => {
    if (!LINK) return;
    if (!LINK.access_token) { say(/expired/i.test(LINK.error_code + LINK.error_description) ? "Link je istekao, zatraži novi." : "Link nije valjan."); return; }
    sb.fromLink(LINK).then(m => { setMe(m); if (LINK.type === "recovery") go("lozinka", undefined, true); else say(LINK.type === "signup" ? "Email je potvrđen, dobrodošao/la! 🎉" : "Dobrodošao/la, " + m.name.split(" ")[0] + " 👋"); }).catch(e => say(e.message));
  }, []);
  const toggleFav = async id => { if (!me) { say("Prijavi se za favorite."); return go("auth", "home"); } const on = favs.includes(id); setFavs(on ? favs.filter(x => x !== id) : [...favs, id]); try { await sb.fav(id, on); } catch { say("Greška, pokušaj ponovno."); loadFavs(); } };
  const need = n => me ? go(n) : go("auth", n);

  const list = useMemo(() => {
    const t = fold(q.trim());
    let r = live.filter(a => (!cat || a.cat === cat) && (!t || startsWord(`${a.make} ${a.model} ${a.city} ${a.year} ${BN[a.body] || ""} ${a.fuel || ""}`, q)) && (!body || a.body === body) && (!fl.pmin || a.price >= +fl.pmin) && (!fl.pmax || a.price <= +fl.pmax) && (!fl.ymin || a.year >= +fl.ymin) && (!fl.ymax || a.year <= +fl.ymax) && (!fl.kmax || a.km <= +fl.kmax) && (!fl.fuel || a.fuel === fl.fuel) && (!fl.gear || a.gear === fl.gear) && (!fl.city || a.city === fl.city) && (!fl.ksmin || KS(a.details?.kw || 0) >= +fl.ksmin) && (!fl.color || a.details?.color === fl.color) && (!fl.noacc || a.details?.noacc) && (!fl.service || a.details?.service) && (!fl.biz || (fl.biz === "biz") === !!profs[a.owner]?.biz)
      && (!fl.make || a.make === fl.make) && (!fl.model || a.model === fl.model) && (!fl.drive || a.details?.drive === fl.drive || (fl.drive === "4x4" && a.equip?.includes("4x4 pogon"))) && (!fl.cond || (fl.cond === "novo") === (a.details?.cond === "novo"))
      && (!fl.war || a.details?.war > 0) && (!fl.eco || a.fuel === "Hibrid" || a.fuel === "Električni") && (!fl.dmg || (fl.dmg === "only") === !!a.details?.dmg));
    return r.sort((a, b) => (a.sold - b.sold) || (b.featured - a.featured) || (sort === "pa" ? a.price - b.price : sort === "pd" ? b.price - a.price : sort === "km" ? a.km - b.km : sort === "yd" ? b.year - a.year : b.created - a.created));
  }, [live, q, cat, sort, fl, body, profs]);

  const Card = ({ a }) => (
    <div className={"card" + (a.sold ? " is-sold" : "") + (a.featured && !a.sold ? " is-feat" : "")} onClick={() => go("ad", a.id)}>
      <div className="ph">{a.photos[0] ? <img src={img0(a)} alt={title(a)} loading="lazy" decoding="async" /> : CE(a)}<div className="price">{eur(a.price)}</div>{a.oldPrice > a.price && !a.sold && <div className="drop">↓ Snižena cijena</div>}{a.featured && !a.sold && <div className="feat"><Ic n="star" s={12} fill="currentColor" />Istaknuto</div>}{a.sold ? <div className="new sold">PRODANO</div> : Date.now() - a.created < 2 * 864e5 && <div className="new">NOVO</div>}</div>
      <div className="cb"><div className="ct">{title(a)}</div>
        <div className="tags"><span><Ic n="cal" s={14} />{a.year}</span><span><Ic n="gauge" s={14} />{a.km.toLocaleString("hr-HR")} km</span><span><Ic n="fuel" s={14} />{a.fuel}</span>{a.gear && <span><Ic n="gear" s={14} />{a.gear}</span>}</div>
        {(a.details?.cond === "novo" || a.details?.war > 0 || a.details?.dmg) && <div className="xb">{a.details?.cond === "novo" && <span className="nv">Novo vozilo</span>}{a.details?.war > 0 && <span className="wr"><Ic n="shield" s={12} />Garancija {warText(a.details.war)}</span>}{a.details?.dmg && <span className="dm">Oštećen / u kvaru</span>}</div>}
        <div className="foot"><span><Ic n="pin" s={14} />{a.city}{profs[a.owner]?.biz && <b className="bizb">Autokuća</b>}</span><span><Ic n="clock" s={14} />{ago(a.created)}</span></div></div>
      {a.owner !== me?.id && <button className={"hrt" + (favs.includes(a.id) ? " on" : "")} aria-label="Favorit" onClick={e => { e.stopPropagation(); toggleFav(a.id); }}><Ic n="heart" s={19} fill={favs.includes(a.id) ? "currentColor" : "none"} /></button>}
    </div>);
  // Mala kartica za početnu na mobitelu (mreža 2 stupca i vodoravni niz)
  const MiniCard = ({ a }) => (
    <div className={"hk" + (a.sold ? " is-sold" : "") + (a.featured && !a.sold ? " is-feat" : "")} role="link" tabIndex={0} aria-label={`${title(a)}, ${eur(a.price)}`} onClick={() => go("ad", a.id)} onKeyDown={e => e.key === "Enter" && go("ad", a.id)}>
      <div className="hk-ph">{a.photos[0] ? <img src={img0(a)} alt="" loading="lazy" decoding="async" /> : CE(a)}{a.featured && !a.sold ? <div className="hk-bg feat"><Ic n="star" s={11} fill="currentColor" />Istaknuto</div> : a.sold ? <div className="hk-bg sold">PRODANO</div> : Date.now() - a.created < 2 * 864e5 && <div className="hk-bg nw">NOVO</div>}</div>
      <div className="hk-b"><b className="hk-p">{eur(a.price)}</b><div className="hk-t">{title(a)}</div><div className="hk-m">{[a.year, a.km != null && a.km.toLocaleString("hr-HR") + " km", a.fuel].filter(Boolean).join(" · ")}</div><div className="hk-c"><Ic n="pin" s={12} />{a.city}</div></div>
      {a.owner !== me?.id && <button className={"hrt" + (favs.includes(a.id) ? " on" : "")} aria-label={favs.includes(a.id) ? "Ukloni iz favorita" : "Dodaj u favorite"} onClick={e => { e.stopPropagation(); toggleFav(a.id); }}><Ic n="heart" s={17} fill={favs.includes(a.id) ? "currentColor" : "none"} /></button>}
    </div>);
  // Kompaktna kartica za popis rezultata (slika lijevo, podaci desno)
  const Row = ({ a }) => (
    <div className={"rcard" + (a.sold ? " is-sold" : "") + (a.featured && !a.sold ? " is-feat" : "")} onClick={() => go("ad", a.id)}>
      <div className="rph">{a.photos[0] ? <img src={img0(a)} alt={title(a)} loading="lazy" decoding="async" /> : CE(a)}{a.sold ? <i className="rb2 s">PRODANO</i> : a.featured ? <i className="rb2 f"><Ic n="star" s={10} fill="currentColor" />Istaknuto</i> : Date.now() - a.created < 2 * 864e5 && <i className="rb2 n">NOVO</i>}</div>
      <div className="rbd"><div className="rt">{title(a)}</div>
        <div className="rs">{[a.year + ".", a.km.toLocaleString("hr-HR") + " km", a.fuel, a.gear].filter(Boolean).join(" · ")}</div>
        <div className="rp">{eur(a.price)}{a.oldPrice > a.price && !a.sold && <s>{eur(a.oldPrice)}</s>}</div>
        {(a.details?.cond === "novo" || a.details?.war > 0 || a.details?.dmg) && <div className="xb">{a.details?.cond === "novo" && <span className="nv">Novo vozilo</span>}{a.details?.war > 0 && <span className="wr"><Ic n="shield" s={12} />Garancija {warText(a.details.war)}</span>}{a.details?.dmg && <span className="dm">Oštećen / u kvaru</span>}</div>}
        <div className="rf"><span><Ic n="pin" s={13} />{a.city}{profs[a.owner]?.biz && <b className="bizb">Autokuća</b>}</span><span>{ago(a.created)}</span></div></div>
      {a.owner !== me?.id && <button className={"rh" + (favs.includes(a.id) ? " on" : "")} aria-label="Favorit" onClick={e => { e.stopPropagation(); toggleFav(a.id); }}><Ic n="heart" s={18} fill={favs.includes(a.id) ? "currentColor" : "none"} /></button>}
    </div>);
  const Head = ({ t, back }) => <div className="hd"><div className="top"><div style={{ fontWeight: 700, fontSize: 18 }}><span style={{ display: "flex", alignItems: "center", gap: 10 }}>{back && <span style={{ cursor: "pointer", display: "flex" }} onClick={() => goBack(back)}><Ic n="back" /></span>}{t}</span></div></div></div>;

  // AUTH – prijava, registracija, zaboravljena lozinka
  const Auth = () => {
    const [mode, setMode] = useState("in"); // in | up | reset | sent (provjeri email)
    const [f, setF] = useState({ email: "", pass: "", name: "", phone: "" }); const [err, setErr] = useState(""); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(""); const [agree, setAgree] = useState(false); const [doc, setDoc] = useState(null);
    // Uvjeti/privatnost iznad obrasca, da upisani podaci ostanu (tipka natrag zatvara)
    const openDoc = d => { setDoc(d); openLayer(() => setDoc(null)); }, closeDoc = () => { setDoc(null); closeLayer(); };
    const s = k => e => setF({ ...f, [k]: e.target.value });
    const to = m => { setMode(m); setErr(""); };
    const submit = async () => {
      const email = f.email.trim().toLowerCase();
      if (mode === "up") { const nm = f.name.trim().replace(/\s+/g, " "); if (!/^[\p{L}\d._-]+( [\p{L}\d._-]+)*$/u.test(nm) || nm.length < 3 || nm.length > 30) return setErr("Korisničko ime: 3–30 znakova – slova, brojevi, razmak i . _ -"); }
      if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Unesi ispravan email.");
      if (mode === "in" && !f.pass) return setErr("Upiši lozinku.");
      if (mode === "up" && pwCheck(f.pass)) return setErr(pwCheck(f.pass));
      if (mode === "up" && !agree) return setErr("Za otvaranje računa prihvati Uvjete korištenja.");
      setErr(""); setBusy(true);
      try {
        if (mode === "reset") { await sb.recover(email); setSent("Poslali smo ti link za novu lozinku na " + email + "."); return to("sent"); }
        const m = mode === "up" ? await sb.signUp(email, f.pass, f.name.trim().replace(/\s+/g, " "), f.phone.trim()) : await sb.signIn(email, f.pass);
        if (!m) { setSent("Poslali smo ti link za potvrdu računa na " + email + ". Klikni na njega i prijavljen/a si."); return to("sent"); }
        setMe(m); say(mode === "up" ? "Račun je kreiran 🎉" : "Dobrodošao/la, " + m.name.split(" ")[0]);
        if (view.n === "auth") { const [tn, tid] = (view.id && view.id !== "auth" ? view.id : "home").split("~"); go(tn, tid, true); }
      } catch (e) { setErr(e.message); } finally { setBusy(false); }
    };
    const F = ({ k, l, ...p }) => <><label className="lb" htmlFor={"af-" + k}>{l}</label><div className="af"><input id={"af-" + k} className="in" value={f[k]} onChange={s(k)} onKeyDown={e => e.key === "Enter" && submit()} {...p} />{k === "pass" && <button type="button" className="eye" aria-label={show ? "Sakrij lozinku" : "Prikaži lozinku"} onClick={() => setShow(!show)}><Ic n={show ? "eyeoff" : "eye"} s={20} /></button>}</div></>;
    const H = { in: ["Dobro došli", "Prijavi se na svoj račun."], up: ["Otvori besplatan račun", "Objavljuj oglase i spremaj favorite – bez naknade."], reset: ["Zaboravljena lozinka", "Upiši email računa i poslat ćemo ti link za novu lozinku."], sent: ["Provjeri email", sent] }[mode];
    return (<><div className="hd ahd"><div className="top">{view.n === "auth" ? <button className="ib" aria-label="Natrag" onClick={() => goBack()}><Ic n="back" /></button> : <span />}<div className="logo">Vozi<b>.hr</b></div><span style={{ width: 40 }} /></div></div>
      <div className="authw">
        {mode !== "sent" && mode !== "reset" && <div className="atabs">{[["in", "Prijava"], ["up", "Registracija"]].map(([k, l]) => <button key={k} className={mode === k ? "on" : ""} onClick={() => to(k)}>{l}</button>)}</div>}
        {mode === "sent" && <div className="aok"><Ic n="mail" s={30} /></div>}
        <h1 className="ah">{H[0]}</h1><p className="asub">{H[1]}</p>
        {mode === "sent" ? <><p className="asub" style={{ fontSize: 13 }}>Ne vidiš ga? Provjeri i mapu Neželjena pošta (spam).</p><button className="btn ab" onClick={() => to("in")}>Natrag na prijavu</button></> : <>
          {mode === "up" && F({ k: "name", l: "KORISNIČKO IME", autoComplete: "username", autoCapitalize: "none" })}
          {mode === "up" && F({ k: "phone", l: "TELEFON", placeholder: "+385 9x xxx xxxx", autoComplete: "tel", inputMode: "tel" })}
          {F({ k: "email", l: "EMAIL", type: "email", autoComplete: "email", inputMode: "email" })}
          {mode !== "reset" && F({ k: "pass", l: "LOZINKA", type: show ? "text" : "password", placeholder: mode === "up" ? "Najmanje 8 znakova, slovo i broj" : "Tvoja lozinka", autoComplete: mode === "in" ? "current-password" : "new-password" })}
          {mode === "up" && <PwMeter p={f.pass} />}
          {mode === "up" && <><label className="acheck"><input type="checkbox" checked={agree} onChange={e => { setAgree(e.target.checked); setErr(""); }} /><span>Prihvaćam <button type="button" className="alink" onClick={() => openDoc("uvjeti")}>Uvjete korištenja</button>.</span></label>
            <p className="anote">Kako postupamo s tvojim podacima piše u <button type="button" className="alink" onClick={() => openDoc("privatnost")}>Politici privatnosti</button>. Ne koristimo kolačiće za praćenje ni analitiku.</p></>}
          {err && <div className="err">{err}</div>}
          <button className="btn ab" disabled={busy} onClick={submit}>{busy ? "Trenutak…" : { in: "Prijava", up: "Otvori račun", reset: "Pošalji link" }[mode]}<Ic n="arrow" s={20} /></button>
          {mode === "in" && <button className="alink" onClick={() => to("reset")}>Zaboravio si lozinku?</button>}
          {mode === "reset" && <button className="alink" onClick={() => to("in")}>Natrag na prijavu</button>}
          {ext.google && (mode === "in" || mode === "up") && <><div className="aor"><span>ili</span></div>
            <button className="agoog" onClick={() => sb.google()}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" /><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.2z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z" /></svg>Nastavi s Googleom</button>
            <p className="anote" style={{ textAlign: "center", marginTop: 10 }}>Nastavkom s Googleom prihvaćaš <button type="button" className="alink" onClick={() => openDoc("uvjeti")}>Uvjete korištenja</button>.</p></>}
        </>}
      </div>
      <div className="afoot">
        {mode === "in" && <div>Nemaš račun? <button className="alink" onClick={() => to("up")}>Otvori račun</button></div>}
        {mode === "up" && <div>Već imaš račun? <button className="alink" onClick={() => to("in")}>Prijavi se</button></div>}
        <button className="abrowse" onClick={() => go("home")}><Ic n="search" s={18} />Pregledaj oglase bez računa</button>
        <div className="alegal"><button className="alink" onClick={() => openDoc("uvjeti")}>Uvjeti korištenja</button> · <button className="alink" onClick={() => openDoc("privatnost")}>Politika privatnosti</button></div>
      </div>
      {doc && <div className="lsheet" role="dialog"><div className="lsh"><button className="ib" aria-label="Zatvori" onClick={closeDoc}><Ic n="x" /></button><b>{doc === "uvjeti" ? "Uvjeti korištenja" : "Politika privatnosti"}</b></div>{doc === "uvjeti" ? <Terms /> : <Privacy />}</div>}</>);
  };

  // NOVA LOZINKA (iz linka u emailu)
  const NewPass = () => {
    const [p, setP] = useState(""); const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
    const save = async () => { if (pwCheck(p)) return setErr(pwCheck(p)); setBusy(true); try { await sb.setPass(p); say("Lozinka je promijenjena ✅"); go("home", undefined, true); } catch (e) { setErr(e.message); } finally { setBusy(false); } };
    return (<><div className="hd ahd"><div className="top"><span style={{ width: 40 }} /><div className="logo">Vozi<b>.hr</b></div><span style={{ width: 40 }} /></div></div>
      <div className="authw"><h1 className="ah">Nova lozinka</h1><p className="asub">{me ? "Upiši novu lozinku za " + me.email + "." : "Link nije valjan ili je istekao."}</p>
        {me && <><label className="lb">NOVA LOZINKA</label><div className="af"><input className="in" type={show ? "text" : "password"} value={p} onChange={e => setP(e.target.value)} placeholder="Najmanje 8 znakova, slovo i broj" autoComplete="new-password" onKeyDown={e => e.key === "Enter" && save()} /><button type="button" className="eye" aria-label="Prikaži lozinku" onClick={() => setShow(!show)}><Ic n={show ? "eyeoff" : "eye"} s={20} /></button></div><PwMeter p={p} />
          {err && <div className="err">{err}</div>}<button className="btn ab" disabled={busy} onClick={save}>Spremi lozinku<Ic n="arrow" s={20} /></button></>}
        {!me && <button className="btn ab" onClick={() => go("auth", undefined, true)}>Na prijavu</button>}</div></>);
  };

  // POST
  const publish = async (f, ph) => {
    try { const ad = await sb.saveAd(f, ph, me); setAds(x => [ad, ...x]); say("Oglas je objavljen ✅"); go("ad", ad.id, true); }
    catch (x) { say("Objava nije uspjela: " + x.message); }
  };
  const saveEdit = id => async (f, ph) => {
    try { const ad = await sb.saveAd(f, ph, me, id, ads.find(a => a.id === id)); setAds(x => x.map(a => a.id === id ? ad : a)); say("Promjene su spremljene ✅"); goBack("ad", id); }
    catch (x) { say("Spremanje nije uspjelo: " + x.message); }
  };

  // DETAIL
  const Detail = () => {
    const a = ads.find(x => String(x.id) === String(view.id)); const [i, setI] = useState(0); const [more, setMore] = useState(false); const gt = useRef();
    useEffect(() => { if (a && !(me && a.owner === me.id)) sb.addView(a.id); }, [a?.id]);
    if (!a && !loaded) return <><Head t="Oglas" back="home" /><div className="empty">Učitavanje…</div></>;
    if (!a) return <><Head t="Oglas" back="home" /><div className="empty"><div><Ic n="search" s={34} /></div>Oglas ne postoji.</div></>;
    if (a.hidden && !(me && a.owner === me.id) && !isAdmin) return <><Head t="Oglas" back="home" /><div className="empty"><div><Ic n="eyeoff" s={34} /></div><b>Oglas nije dostupan</b><div className="cm" style={{ marginTop: 6 }}>Ovaj oglas je uklonjen.</div></div></>;
    if (a.expired && !(me && a.owner === me.id) && !isAdmin) return <><Head t="Oglas" back="home" /><div className="empty"><div><Ic n="clock" s={34} /></div><b>Oglas je istekao</b><div className="cm" style={{ marginTop: 6 }}>Ovaj oglas više nije aktivan.</div></div></>;
    const mine = me && a.owner === me.id, tel = telD(a.phone), fav = favs.includes(a.id);
    const share = async () => { const u = location.href; try { if (navigator.share) await navigator.share({ title: title(a), text: `${title(a)} – ${eur(a.price)}`, url: u }); else { await navigator.clipboard.writeText(u); say("Link kopiran"); } } catch { } };
    const renew = async () => { try { const e = await sb.renew(a.id); setAds(ads.map(x => x.id === a.id ? { ...x, expires: new Date(e).getTime(), expired: false } : x)); say("Oglas je obnovljen na 60 dana ✅"); } catch (x) { say(x.message); } };
    const dLeft = Math.ceil((a.expires - Date.now()) / 864e5);
    const del = async () => { if (window.confirm("Obrisati ovaj oglas? To se ne može poništiti.")) { try { await sb.delAd(a.id); setAds(ads.filter(x => x.id !== a.id)); say("Oglas obrisan"); go("home"); } catch (x) { say("Brisanje nije uspjelo: " + x.message); } } };
    const sold = async () => { try { const n = await sb.setSold(a.id, !a.sold); setAds(ads.map(x => x.id === a.id ? n : x)); say(n.sold ? "Oglas je označen kao prodan" : "Oglas je ponovno u prodaji"); } catch (x) { say(x.message); } };
    const msg = `Pozdrav, zanima me ${title(a)} (${eur(a.price)}) s Vozi.hr.`;
    const nOwn = live.filter(x => x.owner === a.owner).length;
    const long = a.desc.length > 280 || a.desc.split("\n").length > 6;
    const dt = a.details || {};
    const specs = [...(dt.cond === "novo" ? [["tag", "Stanje", "Novo vozilo"]] : a.cat !== 4 ? [["tag", "Stanje", dt.dmg ? "Rabljeno, oštećeno / u kvaru" : "Rabljeno"]] : []), ["cal", a.regMonth ? "Prva registracija" : "Godina", a.regMonth ? String(a.regMonth).padStart(2, "0") + "/" + a.year : a.year], ["gauge", "Kilometraža", a.km.toLocaleString("hr-HR") + " km"], ["fuel", "Gorivo", a.fuel], ["gear", "Mjenjač", a.gear], ["grid", "Kategorija", CATS.find(c => c[0] === a.cat)[2]], ...(BN[a.body] ? [["car", "Karoserija", BN[a.body]]] : []), ...(dt.kw ? [["gauge", "Snaga", `${dt.kw} kW (${KS(dt.kw)} KS)`]] : []), ...(dt.cc ? [["gauge", "Obujam motora", dt.cc.toLocaleString("hr-HR") + " cm³"]] : []), ...(dt.drive ? [["car", "Pogon", dt.drive]] : []), ...(dt.seats ? [["user", "Broj sjedala", dt.seats >= 9 ? "8 ili više" : dt.seats]] : []), ...(dt.war ? [["shield", "Garancija", warText(dt.war)]] : []), ...(dt.color ? [["tag", "Boja", dt.color]] : []), ...(dt.doors ? [["car", "Broj vrata", dt.doors]] : []), ...(dt.owners ? [["user", "Broj vlasnika", dt.owners >= 4 ? "4 ili više" : dt.owners]] : []), ...(dt.reg ? [["cal", "Registriran do", dt.reg]] : []), ["pin", "Grad", a.city]].filter(x => x[2]);
    const flags = [dt.war && "Garancija " + warText(dt.war), dt.vin && "VIN upisan", dt.service && "Servisna knjiga", dt.garage && "Garažiran", dt.noacc && "Nije udaren"].filter(Boolean);
    const initials = ini(a.ownerName);
    const gal = <><div className="gwrap">{a.photos.length ? <div ref={gt} tabIndex={0} role="region" aria-label="Fotografije oglasa" className={"gal gtrack" + (a.sold ? " is-sold" : "")} onScroll={e => setI(Math.round(e.target.scrollLeft / e.target.clientWidth))}>{a.photos.map((p, j) => <img key={j} src={p} alt={title(a)} loading={j ? "lazy" : "eager"} decoding="async" onClick={() => openLb({ photos: a.photos, start: j, alt: title(a) })} />)}</div> : <div className={"gal" + (a.sold ? " is-sold" : "")}>{CE(a)}</div>}
      {a.sold && <div className="soldb"><Ic n="tag" s={16} />PRODANO</div>}
      <button className="ib gb" style={{ left: 12 }} onClick={() => goBack()} aria-label="Natrag"><Ic n="back" /></button>
      <div className="gact"><button className="ib gb" onClick={share} aria-label="Podijeli"><Ic n="share" s={19} /></button>
        <button className={"ib gb" + (fav ? " fav" : "")} aria-label="Favorit" onClick={() => toggleFav(a.id)}><Ic n="heart" s={19} fill={fav ? "currentColor" : "none"} /></button></div>
      {a.photos.length > 1 && <div className="gcnt">{i + 1}/{a.photos.length}</div>}</div>
      {a.photos.length > 1 && <div className="th">{a.photos.map((p, j) => <img key={j} src={p} loading="lazy" decoding="async" className={j === i ? "on" : ""} onClick={() => { setI(j); gt.current?.scrollTo({ left: j * gt.current.clientWidth, behavior: "smooth" }); }} alt="" />)}</div>}</>;
    const catN = CATS.find(c => c[0] === a.cat);
    const crumb = <nav className="crumb dcr"><a onClick={() => go("home")}>Početna</a>›<a onClick={() => searchWith({ cat: a.cat })}>{catN?.[2]}</a>›<a onClick={() => searchWith({ cat: a.cat, make: a.make })}>{a.make}</a>›<a onClick={() => searchWith({ cat: a.cat, make: a.make, model: a.model })}>{a.model}</a></nav>;
    const inCmp = cmp.includes(a.id);
    const head = <div className="box">{crumb}<div className="ct" style={{ fontSize: 20 }}>{title(a)}</div><div className="cp" style={{ fontSize: 24 }}>{eur(a.price)}{a.oldPrice > a.price && <span className="oldp">{eur(a.oldPrice)}</span>}</div>{a.oldPrice > a.price && !a.sold && <div className="dropb">↓ Snižena cijena za {eur(a.oldPrice - a.price)}</div>}<div className="cm" style={{ display: "flex", alignItems: "center", gap: 4 }}><Ic n="pin" s={14} />{a.city}{county(a.city) ? ", " + county(a.city) : ""} · {ago(a.created)}{a.views > 0 && <> · <Ic n="eye" s={14} />{a.views} {a.views % 10 === 1 && a.views % 100 !== 11 ? "pregled" : "pregleda"}</>}</div>
      <div className="dtools"><button className={inCmp ? "on" : ""} onClick={() => toggleCmp(a.id)}><Ic n={inCmp ? "check" : "list"} s={16} />{inCmp ? "U usporedbi" : "Usporedi"}</button><button onClick={share}><Ic n="share" s={16} />Podijeli</button><button onClick={() => window.print()}><Ic n="download" s={16} />Ispiši</button></div></div>;
    const hidNote = a.hidden && <div className="hidn"><b>{mine ? "Administrator je uklonio ovaj oglas" : "Oglas je uklonjen"}</b>Razlog: {(a.hiddenReason || "nije naveden").replace(/[.\s]+$/, "")}. Kupci ga ne vide.{mine && <> Ako misliš da je riječ o grešci, javi nam se na <a href="mailto:info@vozi.hr">info@vozi.hr</a>.</>}</div>;
    const soldNote = a.sold && <div className="note"><Ic n="tag" s={18} /><span>Ovo vozilo je <b>prodano</b>.{!mine && " Pogledaj slične oglase ispod."}</span></div>;
    const own = mine ? <div className="box own"><div className="bt">Upravljanje oglasom</div>
      {a.expires > 0 && (a.expired ? <div className="note" style={{ marginBottom: 10 }}><Ic n="clock" s={18} /><span><b>Oglas je istekao</b> i kupci ga ne vide. Obnovi ga na još 60 dana.</span></div> : <div className="cm" style={{ marginBottom: 10 }}>Oglas je aktivan još {dLeft} {dLeft % 10 === 1 && dLeft % 100 !== 11 ? "dan" : "dana"}.</div>)}
      {(a.expired || dLeft <= 14) && <button className="btn" onClick={renew}><Ic n="undo" s={18} />Obnovi oglas na 60 dana</button>}
      <button className="btn g" onClick={() => go("statistika", a.id)}><Ic n="eye" s={18} />Statistika oglasa</button>
      {!a.sold && !a.expired && !a.hidden && (a.featured ? <div className="cm" style={{ margin: "0 0 10px", display: "flex", gap: 6, alignItems: "center" }}><Ic n="star" s={15} fill="currentColor" />Istaknut do {new Date(a.featuredUntil).toLocaleDateString("hr-HR")}</div> : <button className="btn g" onClick={() => openFeat(a)}><Ic n="star" s={18} />Istakni oglas</button>)}
      <button className="btn g" onClick={() => copyAd(a)}><Ic n="plus" s={18} />Kopiraj u novi oglas</button>
      <button className="btn" onClick={() => go("uredi", a.id)}><Ic n="edit" s={18} />Uredi oglas</button>
      <button className="btn g" onClick={sold}><Ic n={a.sold ? "undo" : "tag"} s={18} />{a.sold ? "Vrati u prodaju" : "Označi kao prodano"}</button>
      <button className="lnk red" onClick={del}><Ic n="trash" s={16} />Obriši oglas</button></div>
      : isAdmin && <div className="box own"><div className="bt">Administrator</div>{a.hidden ? <button className="btn" onClick={() => adminSet(a, { hidden_at: null, hidden_reason: null }, "Oglas je vraćen")}><Ic n="undo" s={18} />Vrati oglas</button> : !a.reviewed && <button className="btn" onClick={() => adminSet(a, { reviewed_at: new Date().toISOString() }, "Oglas je označen kao provjeren ✅")}><Ic n="check" s={18} />Označi kao provjeren</button>}<button className="btn g" onClick={() => go("statistika", a.id)}><Ic n="eye" s={18} />Statistika oglasa</button><button className="btn g" onClick={() => adminFeature(a, a.featured ? 0 : 30)}><Ic n="star" s={18} />{a.featured ? `Ukloni isticanje (do ${new Date(a.featuredUntil).toLocaleDateString("hr-HR")})` : "Istakni 30 dana"}</button><button className="btn ab" onClick={() => go("admin", "uplata~" + a.id)}><Ic n="plus" s={18} />Upiši uplatu za ovaj oglas</button><button className="btn g" onClick={() => adminShowcase(a, a.showcase ? 0 : 14)}><Ic n="home" s={18} />{a.showcase ? `Makni s naslovnice (do ${new Date(a.showcaseUntil).toLocaleDateString("hr-HR")})` : "Na naslovnicu 14 dana"}</button>{!a.hidden && <button className="btn g" style={{ color: "#c0392b" }} onClick={() => openHide(a)}><Ic n="eyeoff" s={18} />Ukloni oglas (s razlogom)</button>}<button className="lnk red" onClick={del}><Ic n="trash" s={16} />Obriši trajno</button></div>;
    const specBox = <div className="box"><div className="bt">Specifikacije</div><div className="sp">{specs.map(([ic, k, v]) => <div key={k}><span className="si"><Ic n={ic} s={18} /></span><span><small>{k}</small><b>{v}</b></span></div>)}</div>
      {dt.vin && <div className="vin"><span><small>Broj šasije (VIN)</small><b>{dt.vin}</b></span><button className="lnk" onClick={() => { navigator.clipboard?.writeText(dt.vin).then(() => say("VIN je kopiran"), () => { }); }}>Kopiraj</button></div>}
      {flags.length > 0 && <div className="flg">{flags.map(x => <span key={x}><Ic n="check" s={14} w={3} />{x}</span>)}</div>}</div>;
    const eqGroups = [...EQUIP.map(([g]) => g), "Ostalo"].map(g => [g, (a.equip || []).filter(x => (EQ_GROUP[x] || "Ostalo") === g)]).filter(([, l]) => l.length);
    const eqBox = a.equip?.length > 0 && <div className="box"><div className="bt">Oprema ({a.equip.length})</div>{eqGroups.map(([g, l]) => <div key={g} className="eqs"><small>{g}</small><div className="eqg">{l.map(x => <span key={x}><Ic n="check" s={15} w={2.6} />{x}</span>)}</div></div>)}</div>;
    const bp = profs[a.owner];
    const repBtn = !mine && <button className="lnk rep" onClick={() => openRep({ ad_id: a.id, label: title(a) })}><Ic n="flag" s={15} />Prijavi oglas</button>;
    const descBox = a.desc && <div className="box"><div className="bt">Opis</div><div className={"desc" + (long && !more ? " clamp" : "")}>{a.desc}</div>{long && <button className="lnk" onClick={() => setMore(!more)}>{more ? "Prikaži manje" : "Prikaži više"}<Ic n="down" s={16} w={2.4} /></button>}</div>;
    const msgTo = async () => {
      if (!me) { say("Prijavi se da pošalješ poruku."); return go("auth", "ad~" + a.id); }
      try { const c = await sb.startConv(a.id, me.id); sb.contact(a.id, "msg"); setConvs(x => x.some(y => y.id === c.id) ? x : [c, ...x]); go("razgovor", c.id); } catch (e) { say(e.message); }
    };
    const waUrl = `https://wa.me/${intl(a.phone)}?text=${encodeURIComponent(msg)}`, vbUrl = `viber://chat?number=%2B${intl(a.phone)}`;
    const seller = <div className="box"><div className="bt">Prodavač</div><div className="seller" style={{ cursor: "pointer" }} onClick={() => go("prodavac", a.owner)}>{bp?.biz && bp.logo ? <img className="av logo" src={bp.logo} alt="" /> : <span className="av">{initials}</span>}<span style={{ flex: 1, minWidth: 0 }}><b>{bp?.biz && bp.company ? bp.company : a.ownerName || "Privatni prodavač"}{bp?.phone_verified && <Ic n="badge" s={16} />}</b><small>{bp?.biz ? "Autokuća" : "Privatni prodavač"} · {pl(nOwn)}</small>{rates[a.owner] && <small className="srt"><Stars v={rates[a.owner].avg} s={13} /> {rates[a.owner].avg.toLocaleString("hr-HR", { maximumFractionDigits: 1 })} ({rates[a.owner].n})</small>}</span><span style={{ transform: "rotate(180deg)", display: "flex", color: "#b5bac8" }}><Ic n="back" s={18} /></span></div>
      {nOwn > 1 && <button className="lnk" style={{ marginTop: 10 }} onClick={() => go("prodavac", a.owner)}>Svi oglasi prodavača ({nOwn})</button>}
      {bp?.biz && (bp.address || bp.hours) && <div className="bizi">{bp.address && <span><Ic n="pin" s={14} />{bp.address}</span>}{bp.hours && <span><Ic n="clock" s={14} />{bp.hours}</span>}</div>}
      {bp?.phone_verified && <div className="vtel"><Ic n="badge" s={15} />Potvrđen broj telefona</div>}
      {resp[a.owner] !== undefined && <div className="rsp"><Ic n="clock" s={15} />{respText(resp[a.owner])}</div>}
      {tel && <a className="cm" href={"tel:" + tel} onClick={() => !mine && sb.contact(a.id, "call")} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, textDecoration: "none", color: "var(--mut)" }}><Ic n="phone" s={15} />{fmtTel(a.phone)}</a>}
      {wide && !mine && !a.sold && tel && <div className="dcon"><a className="cb2 call" href={"tel:" + tel} onClick={() => sb.contact(a.id, "call")}><Ic n="phone" s={20} />Nazovi {fmtTel(a.phone)}</a>
        <div className="row"><a className="cb2 wa" href={waUrl} target="_blank" rel="noreferrer"><Ic n="chat" s={18} />WhatsApp</a><a className="cb2 vb" href={vbUrl}><Ic n="chat" s={18} />Viber</a></div></div>}
      {!mine && !a.sold && <button className="btn g" style={{ marginTop: 12, marginBottom: 0 }} onClick={msgTo}><Ic n="chat" s={18} />Pošalji poruku</button>}</div>;
    const safe = <div className="note safe"><Ic n="shield" s={20} /><span><b>Kupuj sigurno</b>Nikad ne plaćaj unaprijed prije nego što vidiš vozilo i dokumente. Provjeri da se broj šasije (VIN) u prometnoj dozvoli podudara s onim na vozilu i pregledaj vozilo uživo, po mogućnosti u servisu. <a className="lnk2" onClick={() => go("savjeti", "prijevare")}>Kako izbjeći prijevaru →</a></span></div>;
    if (wide) return <div className="wrap dlay"><div className="dmain">{gal}{specBox}{eqBox}{descBox}</div><aside className="dside">{head}{hidNote}{soldNote}{own}{seller}{safe}{repBtn}</aside></div>;
    return (<>{gal}
      <div className="pad">{head}{hidNote}{soldNote}{own}{specBox}{eqBox}{descBox}{seller}{safe}{repBtn}</div>
    </>);
  };

  const Chips = () => <><div className="chips">{[[0, "Sve"], ...CATS.map(c => [c[0], c[2]])].map(([id, l]) => <button key={id} className={"chip" + (cat === id ? " on" : "")} onClick={() => { setCat(id); if (id !== 1) setBody(""); }}>{l}</button>)}</div>
    {cat === 1 && <div className="chips" style={{ paddingTop: 4 }}>{[["", "Sve karoserije"], ...BODY].map(([k, l]) => <button key={k} className={"chip" + (body === k ? " on" : "")} onClick={() => setBody(k)}>{l}</button>)}</div>}</>;
  const none = (e, t) => <div className="empty"><div><Ic n={e} s={34} /></div><b>{t}</b></div>;
  const v = view.n;

  const profApi = {
    fmtTel, ago, pl, isAdmin, myProf, copy: copyAd,
    exporter: async () => { const mine = ads.filter(x => x.owner === me.id); if (!mine.length) return say("Još nemaš oglasa za izvoz."); const [m, st] = await Promise.all([import("./Import.jsx"), sb.myStats()]); const n = m.exportAds(mine, st); say(`Preuzeto: ${pl(n)} ✅`); },
    importer: done => <Suspense fallback={<div className="cm" style={{ textAlign: "center", padding: 20 }}>Učitavanje…</div>}><BulkImport me={me} onImport={async rows => { const l = await sb.bulkAds(rows); setAds(x => [...l, ...x]); }} onDone={n => { say(`Uvezeno: ${pl(n)} ✅`); done(); }} /></Suspense>,
    saveBiz: async (p, logoData) => { let logo = p.logo; if (logoData) logo = await sb.uploadLogo(me.id, logoData); const r = await sb.saveProfileBiz(me.id, { ...p, logo }); setMyProf(r[0] || null); loadProfs(); say("Podaci su spremljeni ✅"); },
    phoneSend: async ph => { await sb.phoneSend(ph); },
    phoneVerify: async (ph, code) => { await sb.phoneVerify(ph, code); setMyProf(await sb.myProfile(me.id)); loadProfs(); say("Broj telefona je potvrđen ✅"); },
    renew: renewAd,
    setSold: async a => { try { const n = await sb.setSold(a.id, !a.sold); setAds(x => x.map(y => y.id === a.id ? n : y)); say(n.sold ? "Oglas je označen kao prodan" : "Oglas je ponovno u prodaji"); } catch (e) { say(e.message); } },
    delAd: async a => { if (!window.confirm(`Obrisati oglas ${a.make} ${a.model}? To se ne može poništiti.`)) return; try { await sb.delAd(a.id); setAds(x => x.filter(y => y.id !== a.id)); say("Oglas obrisan"); } catch (e) { say("Brisanje nije uspjelo: " + e.message); } },
    saveProfile: async f => { const m = await sb.updateProfile(me, f); setMe(m); setAds(x => x.map(a => a.owner === m.id ? { ...a, ownerName: m.name, owner_name: m.name } : a)); say("Profil je spremljen ✅"); },
    changePass: async (cur, nw) => { await sb.changePass(me.email, cur, nw); say("Lozinka je promijenjena ✅"); },
    logout: async () => { sb.out(); setMe(null); setFavs([]); say("Odjavljen/a si"); go("home"); },
    deleteAccount: async () => { try { await sb.deleteAccount(me.id); setAds(x => x.filter(a => a.owner !== me.id)); setMe(null); setFavs([]); say("Račun je obrisan"); go("home", undefined, true); } catch (e) { say(e.message); } },
  };

  return (<div className={"app" + (wide ? " wide" : "")}><style>{CSS + LEGAL_CSS + PROFILE_CSS + MSG_CSS + GAL_CSS + EXTRA_CSS + HOME_CSS + GUIDE_CSS + PRICING_CSS + SEARCHFORM_CSS + SUGGEST_CSS + ADMIN2_CSS + THEME_CSS + DARK_CSS}</style>
    {wide && v !== "oglas" && v !== "uredi" && <header className="dtop"><div className="dti">
      <button className="logo" onClick={() => go("home")}>Vozi<b>.hr</b></button>
      {v !== "home" && v !== "trazi" ? <SearchBox className="srch dsr" q={q} setQ={setQ} ads={live.filter(a => !a.sold)} onPick={s => { pickSug(s); go("trazi"); }} onEnter={() => go("trazi")} /> : <span style={{ flex: 1 }} />}
      <nav>{[["home", "home", "Početna"], ["trazi", "search", "Traži"], ["favoriti", "heart", "Favoriti"], ["poruke", "chat", "Poruke"], ["profil", "user", me ? "Profil" : "Prijava"]].map(([k, i, l]) => <button key={k} className={v === k || (k === "poruke" && v === "razgovor") ? "on" : ""} onClick={() => k === "poruke" ? need(k) : go(k)}><Ic n={i} s={19} fill={k === "favoriti" && favs.length ? "currentColor" : "none"} />{l}{k === "favoriti" && favs.length > 0 && <em>{favs.length}</em>}{k === "poruke" && nUnread > 0 && <em>{nUnread}</em>}{k === "profil" && expiring.length > 0 && <em className="dot" />}</button>)}</nav>
      <button className="btn o s" onClick={() => need("oglas")}><Ic n="plus" s={18} w={2.6} />Predaj oglas</button></div></header>}
    {v === "home" && <><div className="hd hero"><div className="top"><div className="logo">Vozi<b>.hr</b></div><button className="ib" aria-label="Favoriti" onClick={() => go("favoriti")}><Ic n="heart" fill={favs.length ? "currentColor" : "none"} /></button></div>
      <div className="h1">Pronađi savršeno vozilo</div><div className="h1s">{(n => n >= 100 ? `${pl(n)} diljem Hrvatske` : "Besplatni oglasi za automobile, motocikle i ostala vozila")(live.filter(a => !a.sold).length)}</div>
      {wide ? <QuickSearch ads={live.filter(a => !a.sold)} onSearch={searchWith} /> : <div className="hsr"><SearchBox q={q} setQ={setQ} ads={live.filter(a => !a.sold)} onPick={s => { pickSug(s); go("trazi"); }} onEnter={() => go("trazi")} />
        <div className="hqc">{[["Do 5.000 €", { pmax: "5000" }], ["Do 10.000 €", { pmax: "10000" }], ["Automatik", { gear: "Automatik" }], ["Hibrid i električni", { eco: "1" }]].map(([l, o]) => <button key={l} onClick={() => searchWith({ cat: 1, ...o })}>{l}</button>)}<button className="all" onClick={() => go("pretraga")}><Ic n="sliders" s={15} />Svi filteri</button></div></div>}</div>
      <div className="wrap"><ExpBanner /><div className="sec">Kategorije</div><div className="cgrid">{CATS.map(c => <button key={c[0]} className="vc" onClick={() => { setCat(c[0]); setBody(""); go("trazi"); }}><Vehicle k={c[3]} /><b>{c[2]}</b><small>{(n => n ? pl(n) : "\u00a0")(ads.filter(a => a.cat === c[0] && !a.sold).length)}</small></button>)}</div>
      <button className="promo" onClick={() => need("oglas")}><i><Ic n="plus" s={22} w={2.4} /></i><span><b>Objavi oglas besplatno</b><small>Prodaj vozilo – oglas je gotov za 2 minute</small></span><span className="go"><Ic n="arrow" s={20} /></span></button>
      <div className="sec">Popularne marke<button className="seca" onClick={() => go("marke")}>Sve marke<Ic n="arrow" s={15} /></button></div><BrandGrid wide={wide} ads={live.filter(a => !a.sold)} onPick={m => searchWith({ cat: 1, make: m })} />
      {live.some(a => a.showcase && !a.sold) && <><div className="sec"><Ic n="star" s={16} fill="currentColor" /> Istaknuti oglasi</div><div className={wide ? "cards" : "hk-rail"}>{live.filter(a => a.showcase && !a.sold).sort((a, b) => b.showcaseUntil - a.showcaseUntil).slice(0, 8).map(a => wide ? <Card key={a.id} a={a} /> : <MiniCard key={a.id} a={a} />)}</div></>}
      <div className="sec">Novi oglasi<button className="seca" onClick={() => searchWith({})}>Svi oglasi<Ic n="arrow" s={15} /></button></div>{!live.length && none("search", "Još nema oglasa. Budi prvi!")}<div className={wide ? "cards" : "hk-grid"}>{live.filter(a => !a.sold).sort((a, b) => b.created - a.created).slice(0, wide ? 12 : 8).map(a => wide ? <Card key={a.id} a={a} /> : <MiniCard key={a.id} a={a} />)}</div>
      {live.some(a => !a.sold) && <><div className="sec">Vozila po gradovima</div><TopList ads={live.filter(a => !a.sold)} k="city" max={15} icon="pin" onPick={c => searchWith({ city: c })} /></>}
      {Object.values(profs).some(p => p.biz && live.some(a => a.owner === p.id && !a.sold)) && <><div className="sec">Autokuće i trgovci<button className="seca" onClick={() => go("trgovci")}>Svi trgovci<Ic n="arrow" s={15} /></button></div><Dealers ads={live.filter(a => !a.sold)} profs={profs} go={go} thumb={a => a.photos[0] ? <img src={img0(a)} alt="" loading="lazy" /> : CE(a)} /></>}
      <div className="sec">Savjeti za kupce i prodavače<button className="seca" onClick={() => go("savjeti")}>Svi savjeti<Ic n="arrow" s={15} /></button></div><GuideCards go={go} />
      <div className="sec">Zašto Vozi.hr</div><Trust />
      <div className="hfoot">{[["cjenik", "Cjenik"], ["savjeti", "Savjeti"], ["trgovci", "Autokuće"], ["uvjeti", "Uvjeti korištenja"], ["privatnost", "Privatnost"]].map(([k, l]) => <button key={k} onClick={() => go(k)}>{l}</button>)}<a href="mailto:info@vozi.hr">info@vozi.hr</a><small>© {new Date().getFullYear()} Vozi.hr</small></div></div></>}
    {v === "usporedi" && (() => { const l = cmp.map(id => ads.find(a => a.id === id)).filter(Boolean);
      const rows = [["Cijena", a => eur(a.price)], ["Godina", a => a.year], ["Kilometraža", a => a.km.toLocaleString("hr-HR") + " km"], ["Gorivo", a => a.fuel], ["Mjenjač", a => a.gear], ["Snaga", a => a.details?.kw ? `${a.details.kw} kW (${KS(a.details.kw)} KS)` : ""], ["Obujam", a => a.details?.cc ? a.details.cc.toLocaleString("hr-HR") + " cm³" : ""], ["Pogon", a => a.details?.drive], ["Karoserija", a => BN[a.body]], ["Boja", a => a.details?.color], ["Vlasnika", a => a.details?.owners], ["Stanje", a => a.details?.cond === "novo" ? "Novo" : a.details?.dmg ? "Oštećeno" : "Rabljeno"], ["Garancija", a => a.details?.war ? warText(a.details.war) : "Bez"], ["Servisna knjiga", a => a.details?.service ? "Da" : ""], ["Nije udaren", a => a.details?.noacc ? "Da" : ""], ["Oprema", a => (a.equip || []).length ? (a.equip || []).length + " stavki" : ""], ["Lokacija", a => a.city], ["Prodavač", a => profs[a.owner]?.biz ? profs[a.owner].company || "Autokuća" : "Privatni"]];
      const best = { Cijena: "min", Kilometraža: "min", Godina: "max" }, val = { Cijena: a => a.price, Kilometraža: a => a.km, Godina: a => a.year };
      return <><Head t="Usporedba vozila" back="home" />
        {l.length < 2 ? <div className="empty"><div><Ic n="list" s={34} /></div><b>{l.length ? "Dodaj još jedno vozilo" : "Nema vozila za usporedbu"}</b><div className="cm" style={{ marginTop: 6 }}>Na oglasu dodirni „Usporedi”. Usporediti možeš do 3 vozila.</div><button className="btn g" style={{ width: "auto", margin: "14px auto 0", padding: "0 18px" }} onClick={() => searchWith({})}>Pretraži oglase</button></div>
        : <div className="wrap cmpw"><div className="cmpt" style={{ "--n": l.length }}>
          <div className="cmph"><span />{l.map(a => <div key={a.id}><button className="cmpx" aria-label="Ukloni iz usporedbe" onClick={() => saveCmp(cmp.filter(x => x !== a.id))}><Ic n="x" s={14} w={2.6} /></button><div className="cimg" onClick={() => go("ad", a.id)}>{a.photos[0] ? <img src={img0(a)} alt="" /> : CE(a)}</div><b onClick={() => go("ad", a.id)}>{title(a)}</b></div>)}</div>
          {rows.filter(([, f]) => l.some(a => f(a))).map(([k, f]) => { const vs = val[k] && l.map(val[k]), bv = vs && (best[k] === "min" ? Math.min(...vs) : Math.max(...vs));
            return <div key={k} className="cmpr"><span>{k}</span>{l.map(a => <b key={a.id} className={vs && val[k](a) === bv && new Set(vs).size > 1 ? "best" : ""}>{f(a) || "–"}</b>)}</div>; })}
        </div><button className="lnk" style={{ margin: "14px auto" }} onClick={() => saveCmp([])}>Očisti usporedbu</button></div>}</>;
    })()}
    {cmp.length > 0 && !["usporedi", "oglas", "uredi", "razgovor", "auth"].includes(v) && <button className="cmpbar" onClick={() => go("usporedi")}><Ic n="list" s={18} />Usporedba ({cmp.length}/3)<span>{cmp.length > 1 ? "Usporedi" : "Dodaj još"}<Ic n="arrow" s={16} /></span></button>}
    {v === "cjenik" && <Pricing back={() => goBack()} go={go} need={need} />}
    {v === "savjeti" && <Guides slug={view.id} go={go} back={() => goBack(view.id ? "savjeti" : "home")} />}
    {v === "marke" && <><Head t="Sve marke" back={view.id === "odabir" ? "pretraga" : "home"} /><AllMakes ads={live.filter(a => !a.sold)} onPick={m => view.id === "odabir" ? (setCat(1), setFl(o => ({ ...o, make: m, model: "" })), goBack("pretraga")) : searchWith({ cat: 1, make: m })} /></>}
    {v === "pretraga" && !wide && <SearchForm ads={live.filter(a => !a.sold)} cat={cat} setCat={setCat} fl={fl} setFl={setFl} setF={setF} body={body} setBody={setBody} q={q} setQ={setQ} count={list.length} onShow={() => go("trazi")} onAllMakes={() => go("marke", "odabir")} onClear={() => { setQ(""); setCat(0); setFl(F0); setBody(""); }} onPick={s => { pickSug(s); go("trazi"); }} />}
    {v === "trgovci" && <><Head t="Autokuće i trgovci" back="home" /><div className="wrap" style={{ paddingTop: 14 }}><Dealers ads={live.filter(a => !a.sold)} profs={profs} go={go} thumb={a => a.photos[0] ? <img src={img0(a)} alt="" loading="lazy" /> : CE(a)} />{!Object.values(profs).some(p => p.biz) && none("shop", "Još nema autokuća.")}</div></>}
    {(v === "trazi" || (v === "pretraga" && wide)) && (() => { const fGrid = () => { const yrs = Array.from({ length: new Date().getFullYear() - 1959 }, (_, k) => new Date().getFullYear() - k), cities = [...new Set(live.map(a => a.city).filter(Boolean))].sort((x, y) => x.localeCompare(y, "hr"));
          const S = (k, l, opts) => <label className="fl"><span>{l}</span><select className="sel" value={fl[k]} onChange={e => setF(k, e.target.value)}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
          const N = (k, l) => <label className="fl"><span>{l}</span><input className="in" type="number" inputMode="numeric" min="0" value={fl[k]} onChange={e => setF(k, e.target.value)} placeholder="€" /></label>;
          const makes = [...new Set(live.filter(a => !cat || a.cat === cat).map(a => a.make))].sort((x, y) => x.localeCompare(y, "hr")), models = fl.make ? [...new Set(live.filter(a => a.make === fl.make).map(a => a.model))].sort((x, y) => x.localeCompare(y, "hr")) : [];
          const T = (k, l) => <button className={fl[k] ? "on" : ""} onClick={() => setF(k, fl[k] ? "" : "1")}>{l}</button>;
          return <div className="fgrid"><label className="fl"><span>Marka</span><select className="sel" value={fl.make} onChange={e => setFl(o => ({ ...o, make: e.target.value, model: "" }))}><option value="">Sve marke</option>{makes.map(m => <option key={m}>{m}</option>)}</select></label>
            <label className="fl"><span>Model</span><select className="sel" value={fl.model} disabled={!fl.make} onChange={e => setF("model", e.target.value)}><option value="">{fl.make ? "Svi modeli" : "Odaberi marku"}</option>{models.map(m => <option key={m}>{m}</option>)}</select></label>
            {N("pmin", "Cijena od")}{N("pmax", "Cijena do")}
            {S("ymin", "Godište od", [["", "Sva"], ...yrs.map(y => [y, y])])}{S("ymax", "Godište do", [["", "Sva"], ...yrs.map(y => [y, y])])}
            {S("kmax", "Kilometraža do", [["", "Sve"], ...[10000, 25000, 50000, 75000, 100000, 150000, 200000, 300000].map(k => [k, k.toLocaleString("hr-HR") + " km"])])}{S("city", "Grad", [["", "Svi gradovi"], ...cities.map(c => [c, c])])}
            {S("fuel", "Gorivo", [["", "Sva goriva"], ...FUELS.map(x => [x, x])])}{S("gear", "Mjenjač", [["", "Svi"], ...GEARS.map(x => [x, x])])}
            {S("drive", "Pogon", [["", "Svi"], ...DRIVES.map(x => [x, x])])}{S("cond", "Novo / rabljeno", [["", "Sva vozila"], ["novo", "Nova"], ["rab", "Rabljena"]])}
            {S("ksmin", "Snaga od", [["", "Sve"], ...[75, 100, 125, 150, 200, 250, 300].map(k => [k, k + " KS"])])}{S("color", "Boja", [["", "Sve boje"], ...COLORS.map(x => [x, x])])}
            {S("biz", "Prodavač", [["", "Svi"], ["biz", "Autokuće"], ["priv", "Privatni"]])}{S("dmg", "Oštećena vozila", [["", "Prikaži sva"], ["no", "Bez oštećenih"], ["only", "Samo oštećena / u kvaru"]])}
            <label className="fl fwide"><span>Stanje i jamstvo</span><div className="fchk">{T("war", "S garancijom")}{T("noacc", "Nije udaren")}{T("service", "Serv. knjiga")}{T("eco", "Hibrid i električni")}</div></label></div>; };
      const clear = () => { setQ(""); setCat(0); setFl(F0); setBody(""); };
      const sortSel = <label className="ssel"><Ic n="sort" s={16} /><select value={sort} onChange={e => setSort(e.target.value)} aria-label="Poredaj"><option value="new">Najnovije</option><option value="pa">Najjeftinije</option><option value="pd">Najskuplje</option><option value="km">Najmanje km</option><option value="yd">Najnovije godište</option></select><Ic n="down" s={14} w={2.4} /></label>;
      const k1 = n => (+n).toLocaleString("hr-HR"), act = [["make", fl.make], ["model", fl.model], ["pmin", "od " + k1(fl.pmin) + " €"], ["pmax", "do " + k1(fl.pmax) + " €"], ["ymin", "od " + fl.ymin + "."], ["ymax", "do " + fl.ymax + "."], ["kmax", "do " + k1(fl.kmax) + " km"], ["fuel", fl.fuel], ["gear", fl.gear], ["city", fl.city], ["ksmin", "od " + fl.ksmin + " KS"], ["color", fl.color], ["biz", fl.biz === "biz" ? "Autokuće" : "Privatni"], ["noacc", "Nije udaren"], ["service", "Servisna knjiga"], ["drive", "Pogon: " + fl.drive], ["cond", fl.cond === "novo" ? "Nova vozila" : "Rabljena"], ["war", "S garancijom"], ["eco", "Hibrid i električni"], ["dmg", fl.dmg === "only" ? "Samo oštećena" : "Bez oštećenih"]].filter(([k]) => fl[k]);
      if (wide) return <><div className="hd"><div className="top"><div style={{ fontWeight: 700, fontSize: 18 }}>Pretraži oglase</div></div><SearchBox q={q} setQ={setQ} ads={live.filter(a => !a.sold)} onPick={pickSug} /></div><div className="wrap slay"><aside className="filt"><Chips />
        <div className="pad" style={{ paddingBottom: 0 }}><div className="row"><select className="sel" value={sort} onChange={e => setSort(e.target.value)}><option value="new">Najnovije</option><option value="pa">Najjeftinije</option><option value="pd">Najskuplje</option><option value="km">Najmanje km</option><option value="yd">Najnovije godište</option></select></div>
        {fGrid()}
        <div className="cm" style={{ marginBottom: 10 }}>{found(list.length)} {(q || cat || nF || body) ? <a style={{ color: "var(--brand)", cursor: "pointer" }} onClick={clear}>· Očisti filtere</a> : null}</div></div>
      </aside><section>{list.length ? <div className="cards">{list.map(a => <Card key={a.id} a={a} />)}</div> : none("search", "Nema rezultata")}</section></div></>;
      return <><div className="shd"><div className="sht">Pretraži oglase</div>
        <SearchBox q={q} setQ={setQ} ads={live.filter(a => !a.sold)} onPick={pickSug} /></div>
        <div className="sbar"><Chips />
          <div className="stb"><b>{pl(list.length)}</b><span className="sp2" />{sortSel}<button className="vtg" aria-label={lv === "list" ? "Prikaz u mreži" : "Prikaz u popisu"} onClick={() => setView2(lv === "list" ? "grid" : "list")}><Ic n={lv === "list" ? "grid" : "list"} s={17} /></button><button className={"fbt" + (nF ? " on" : "")} onClick={openF}><Ic n="sliders" s={17} />Filteri{nF > 0 && <em>{nF}</em>}</button></div>
          {(act.length > 0 || body) && <div className="actf">{body && <button onClick={() => setBody("")}>{BN[body]}<Ic n="x" s={13} w={2.6} /></button>}{act.map(([k, t]) => <button key={k} onClick={() => k === "make" ? setFl(o => ({ ...o, make: "", model: "" })) : setF(k, "")}>{t}<Ic n="x" s={13} w={2.6} /></button>)}<button className="clr" onClick={() => { setFl(F0); setBody(""); }}>Očisti sve</button></div>}</div>
        <section className={"sres " + lv}>{list.length ? (lv === "list" ? <div className="rlist">{list.map(a => <Row key={a.id} a={a} />)}</div> : <div className="cards">{list.map(a => <Card key={a.id} a={a} />)}</div>) : <div className="empty"><div><Ic n="search" s={34} /></div><b>Nema rezultata</b>{(q || cat || nF || body) ? <><br /><button className="btn g" style={{ width: "auto", margin: "14px auto 0", padding: "0 18px" }} onClick={clear}>Očisti pretragu i filtere</button></> : null}</div>}</section>
        {fOpen && <div className="lsheet fsheet" role="dialog" aria-label="Filteri"><div className="lsh"><button className="ib" aria-label="Zatvori" onClick={closeF}><Ic n="x" /></button><b>Filteri</b>{nF > 0 && <button className="lnk" style={{ marginLeft: "auto" }} onClick={() => setFl(F0)}>Očisti</button>}</div>
          <div className="wrap fsb">{fGrid()}</div><div className="fsf"><button className="btn ab" onClick={closeF}>Prikaži {pl(list.length)}</button></div></div>}</>;
    })()}
    {v === "ad" && <Detail />}
    <Suspense fallback={<div className="empty">Učitavanje…</div>}>
    {v === "oglas" && (me ? <PostForm key={copySrc?.id || "novi"} me={me} onBack={() => { setCopySrc(null); goBack(); }} onPublish={async (...x) => { await publish(...x); setCopySrc(null); }} initial={copySrc || undefined} copy={!!copySrc} /> : <Auth />)}
    {v === "uredi" && (() => { const a = ads.find(x => String(x.id) === String(view.id)); return me && a && a.owner === me.id ? <PostForm key={a.id} me={me} initial={a} onBack={() => goBack("ad", a.id)} onPublish={saveEdit(a.id)} /> : <Detail />; })()}
    </Suspense>
    {v === "auth" && <Auth />}
    {v === "lozinka" && <NewPass />}
    {v === "privatnost" && <><Head t="Politika privatnosti" back="home" /><Privacy /></>}
    {v === "uvjeti" && <><Head t="Uvjeti korištenja" back="home" /><Terms /></>}
    {v === "favoriti" && <><Head t="Moji favoriti" />{(() => { const l = live.filter(a => favs.includes(a.id)); return l.length ? <div className="wrap" style={{ paddingTop: 12 }}><div className="cards">{l.map(a => <Card key={a.id} a={a} />)}</div></div> : none("heart", "Nema spremljenih oglasa"); })()}</>}
    {v === "profil" && me && <div className="wrap" style={{ paddingTop: 0 }}><ExpBanner /></div>}
    {v === "profil" && (me ? <Profile me={me} ads={ads} favs={favs} theme={theme} pickTheme={pickTheme} go={go} thumb={a => a.photos[0] ? <img src={img0(a)} alt="" loading="lazy" /> : CE(a)} api={profApi} /> : <Auth />)}
    {v === "poruke" && (me ? <><Head t="Poruke" /><Inbox me={me} convs={convs} loaded={convLoaded} go={go} thumb={c => c.ad_photo ? <img src={c.ad_photo} alt="" /> : <Ic n="car" s={26} />} /></> : <Auth />)}
    {v === "razgovor" && (me ? <Chat me={me} conv={convs.find(c => String(c.id) === String(view.id))} back={() => goBack("poruke")} openAd={id => go("ad", id)} thumb={c => c.ad_photo ? <img src={c.ad_photo} alt="" /> : <Ic n="car" s={22} />} api={{ msgs: sb.msgs.bind(sb), send: async (c, b) => { const m = await sb.sendMsg(c, b); loadConvs(); return m; }, markRead: async c => { await sb.markRead(c); loadConvs(); }, say, blocks, block: blockUser, report: (u, name) => openRep({ user: u, label: name }), review: (u, name) => openRv({ seller: u, name }) }} /> : <Auth />)}
    {v === "admin" && (me && isAdmin ? <><Head t="Administracija" back="profil" /><Admin key={view.id || "a"} sub={view.id || ""} payAd={view.id?.startsWith("uplata~") ? view.id.slice(7) : ""} ads={ads} go={go} title={title} thumb={a => a.photos[0] ? <img src={img0(a)} alt="" loading="lazy" /> : CE(a)} api={{ hide: openHide, unhide: a => adminSet(a, { hidden_at: null, hidden_reason: null }, "Oglas je vraćen"), review: (a, on) => adminSet(a, { reviewed_at: on ? new Date().toISOString() : null }, ""), purge: async a => { if (!window.confirm(`Trajno obrisati oglas ${title(a)}? To se ne može poništiti.`)) return; try { await sb.delAd(a.id); setAds(x => x.filter(y => y.id !== a.id)); say("Oglas je trajno obrisan"); } catch (e) { say(e.message); } }, biz: async (u, ok) => { try { await sb.adminBiz(u, ok); await loadProfs(); say(ok ? "Autokuća je odobrena ✅" : "Zahtjev je odbijen"); } catch (e) { say(e.message); } }, stats: sb.adminStats.bind(sb), log: sb.adminLog.bind(sb), back: () => goBack("admin"), payments: sb.payments.bind(sb), addPayment: sb.addPayment.bind(sb), storno: sb.storno.bind(sb), reload: loadAds, reports: sb.reports.bind(sb), setReport: sb.setReport.bind(sb), visits: sb.visits.bind(sb), feature: adminFeature, verify: async (u, on) => { await sb.verifyPhone(u, on); loadProfs(); say(on ? "Telefon je označen kao potvrđen" : "Oznaka potvrde je uklonjena"); }, profs, users: sb.adminUsers.bind(sb), ban: async (u, on) => { await sb.adminBan(u, on); say(on ? "Korisnik je blokiran" : "Korisnik je odblokiran"); loadAds(); }, delAd: async a => { if (!window.confirm(`Obrisati oglas ${title(a)}?`)) return; try { await sb.delAd(a.id); setAds(x => x.filter(y => y.id !== a.id)); say("Oglas obrisan"); } catch (e) { say(e.message); } } }} /></> : <><Head t="Administracija" back="home" /><div className="empty">Nemaš pristup.</div></>)}
    {v === "statistika" && (() => { const a = ads.find(x => String(x.id) === String(view.id)); return me && a && (a.owner === me.id || isAdmin) ? <><Head t={"Statistika · " + title(a)} back="profil" /><div className="wrap" style={{ paddingTop: 14, paddingBottom: 30 }}><div className="box"><Stats ad={a} load={sb.stats.bind(sb)} /></div></div></> : <><Head t="Statistika" back="home" /><div className="empty">{loaded ? "Nemaš pristup." : "Učitavanje…"}</div></>; })()}
    {v === "prodavac" && <Seller id={view.id} ads={live} me={me} loaded={loaded} back={() => goBack()} Card={Card} prof={profs[view.id]} rating={rates[view.id]} resp={resp[view.id] !== undefined ? respText(resp[view.id]) : ""}
      reviews={<SellerReviews seller={view.id} name={(profs[view.id]?.biz && profs[view.id].company) || live.find(a => a.owner === view.id)?.ownerName || "prodavač"} me={me} isAdmin={isAdmin} stamp={rvStamp} onWrite={openRv} api={{ list: sb.reviews.bind(sb), can: sb.canReview.bind(sb), del: async id => { await sb.delReview(id); loadRates(); } }} />} />}
    {!wide && !((v === "oglas" || v === "uredi") && me) && v !== "ad" && v !== "razgovor" && <div className="nav">{[["home", "home", "Početna"], ["pretraga", "search", "Traži"]].map(([k, i, l]) => { const on = v === k || (k === "pretraga" && v === "trazi"); return <button key={k} className={"ni" + (on ? " on" : "")} onClick={() => go(k)}><span><Ic n={i} s={23} w={on ? 2.3 : 1.8} /></span>{l}</button>; })}
      <button className="plus" aria-label="Predaj oglas" onClick={() => need("oglas")}><Ic n="plus" s={26} w={2.6} /></button>
      {[["poruke", "chat", "Poruke"], ["profil", "user", "Profil"]].map(([k, i, l]) => <button key={k} className={"ni" + (v === k || (k === "poruke" && v === "razgovor") ? " on" : "")} onClick={() => k === "poruke" ? need(k) : go(k)}><span><Ic n={i} s={23} w={v === k ? 2.3 : 1.8} />{k === "poruke" && nUnread > 0 && <em className="nb">{nUnread}</em>}{k === "profil" && expiring.length > 0 && <em className="nb dot" />}</span>{l}</button>)}</div>}
    {lb && <Lightbox {...lb} onClose={closeLb} />}
    {hide && <HideSheet ad={{ label: title(hide) + " " + hide.year, owner: hide.ownerName || "" }} onClose={closeHide} onSave={async reason => { await adminSet(hide, { hidden_at: new Date().toISOString(), hidden_reason: reason }, "Oglas je uklonjen"); closeHide(); }} />}
    {rep && <ReportSheet target={rep} onClose={closeRep} onSend={async (reason, note) => { await sb.report({ ad_id: rep.ad_id || null, reported_user: rep.user || null, reason, note: note || null }); say("Hvala! Prijava je poslana administratoru."); closeRep(); }} />}
    {feat && <FeatureInfo ad={feat.a ? title(feat.a) : ""} onClose={closeFeat} onPrices={() => { setFeat(false); go("cjenik"); }} />}
    {rv && <ReviewSheet target={rv} onClose={closeRv} onSave={async (st, body) => { await sb.saveReview(rv.seller, st, body); say("Hvala na ocjeni! ⭐"); closeRv(); loadRates(); setRvStamp(x => x + 1); }} />}
    {toast && <div className="toast" role="status">{toast}</div>}</div>);
}
