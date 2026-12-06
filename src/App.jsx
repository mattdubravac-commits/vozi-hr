import { useState, useEffect, useMemo, useRef } from "react";
import { Vehicle } from "./vehicles.jsx";

const CATS = [[1,"🚗","Osobni automobili","auto"],[2,"🏍️","Motori","motor"],[3,"🚛","Gospodarska vozila","kamion"],[4,"🔧","Dijelovi i oprema","dijelovi"],[5,"🏎️","Oldtimeri","oldtimer"],[6,"⛵","Nautika","brod"]];
// Vrste karoserije (samo za osobne automobile)
const BODY = [["limuzina","Limuzina"],["karavan","Karavan"],["hatchback","Hatchback"],["suv","SUV / Terenac"],["coupe","Sportski / Coupé"],["kabriolet","Kabriolet / Roadster"],["van","Monovolumen / Kombi"],["pickup","Pick-up"]];
const BN = Object.fromEntries(BODY);
const CE = a => <div className="vph"><Vehicle k={a.cat === 1 && BN[a.body] ? a.body : (CATS.find(c => c[0] === a.cat) || CATS[0])[3]} /></div>;
const SEED = [];
const mem = {};
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return k in mem ? mem[k] : d; } },
  set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const SB = "https://hgbluiwxtnobawjyjody.supabase.co", KEY = "sb_publishable_gCYDIZIcvFNw1n1XN1Aa_A_oE52oKfd";
const tr = m => /invalid login/i.test(m) ? "Pogrešan email ili lozinka." : /already|registered/i.test(m) ? "Račun s ovim emailom već postoji." : /rate limit/i.test(m) ? "Previše pokušaja, pokušaj kasnije." : /not confirmed/i.test(m) ? "Potvrdi email pa se prijavi." : m;
const map = r => ({ ...r, desc: r.descr || "", ownerName: r.owner_name, ownerEmail: r.owner_email, created: new Date(r.created_at).getTime(), km: r.km || 0, price: +r.price, photos: r.photos || [], body: r.body || "" });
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
  save(d) { const me = { id: d.user.id, email: d.user.email, name: d.user.user_metadata?.name || d.user.email, phone: d.user.user_metadata?.phone || "" }; ls.set("vozi_sb", { token: d.access_token, ref: d.refresh_token, exp: d.expires_at || Math.floor(Date.now() / 1000) + d.expires_in, me }); return me; },
  async refresh(s) { try { const r = await fetch(SB + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.ref }) }); const d = await r.json(); if (!r.ok) throw 0; this.save(d); return this.s(); } catch { ls.set("vozi_sb", null); return null; } },
  async signUp(email, password, name, phone) { const d = await this.req("/auth/v1/signup", { method: "POST", json: { email, password, data: { name, phone } } }); if (!d.access_token) throw new Error("Potvrdi email (provjeri inbox) pa se prijavi."); return this.save(d); },
  async signIn(email, password) { return this.save(await this.req("/auth/v1/token?grant_type=password", { method: "POST", json: { email, password } })); },
  out() { ls.set("vozi_sb", null); },
  async ads() { return (await this.req("/rest/v1/ads?select=*&order=created_at.desc")).map(map); },
  async addAd(f, photos, me) {
    const urls = [];
    for (const [i, p] of photos.entries()) { const b = await (await fetch(p)).blob(); const path = `${me.id}/${Date.now()}-${i}.jpg`; await this.req("/storage/v1/object/ad-photos/" + path, { method: "POST", body: b, headers: { "Content-Type": "image/jpeg" } }); urls.push(`${SB}/storage/v1/object/public/ad-photos/${path}`); }
    const row = { cat: f.cat, make: f.make, model: f.model, year: f.year, km: f.km, fuel: f.fuel, gear: f.gear, price: f.price, city: f.city, phone: f.phone, descr: f.desc, photos: urls, owner_name: me.name, owner_email: me.email };
    const ins = json => this.req("/rest/v1/ads", { method: "POST", json, headers: { Prefer: "return=representation" } });
    let r;
    if (f.cat === 1 && f.body) {
      // ako stupac "body" još ne postoji u bazi (vidi supabase/add_body.sql), objavi bez njega
      try { r = await ins({ ...row, body: f.body }); } catch (e) { if (!/body/i.test(e.message)) throw e; r = await ins(row); }
    } else r = await ins(row);
    return map(r[0]);
  },
  delAd(id) { return this.req(`/rest/v1/ads?id=eq.${id}`, { method: "DELETE" }); },
  async favs() { return (await this.req("/rest/v1/favorites?select=ad_id")).map(x => x.ad_id); },
  fav(id, on) { return on ? this.req(`/rest/v1/favorites?ad_id=eq.${id}`, { method: "DELETE" }) : this.req("/rest/v1/favorites", { method: "POST", json: { ad_id: id } }); },
};
const eur = n => Number(n).toLocaleString("hr-HR") + " €";
const title = a => `${a.make} ${a.model}`;
const hash = async s => { try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); } catch { return s; } };
const resize = f => new Promise(r => { const i = new Image(); i.onload = () => { const s = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = i.width * s; c.height = i.height * s; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); r(c.toDataURL("image/jpeg", 0.72)); }; i.onerror = () => r(null); i.src = URL.createObjectURL(f); });

const Fld = ({ k, ph, f, s, err, ...r }) => <><input className="in" placeholder={ph} value={f[k]} onChange={s(k)} {...r} />{err[k] && <div className="err">{err[k]}</div>}</>;
const CSS = `*{box-sizing:border-box}:root{color-scheme:light}body{margin:0;background:#f2f4f7}#root{width:100%;max-width:none;text-align:left;border:0;display:block;min-height:0}.app{font-family:'Segoe UI',system-ui,sans-serif;max-width:480px;margin:0 auto;min-height:100vh;background:#f2f4f7;color:#1a1a2e;padding-bottom:84px}
.hd{background:linear-gradient(135deg,#1a3fbf,#2952e3);color:#fff;padding:18px 16px 20px}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.logo{font-size:24px;font-weight:800}.logo b{color:#f5a623}.ib{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:18px;cursor:pointer}
.row{display:flex;gap:8px}.in,.sel,.ta{width:100%;padding:13px 14px;border-radius:12px;border:1.5px solid #e0e4ee;font:inherit;font-size:15px;background:#fff;margin-bottom:12px;outline:none}.in:focus,.sel:focus,.ta:focus{border-color:#2952e3}
.hd .in{border:0;margin:0}.btn{border:0;border-radius:12px;padding:14px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;width:100%;background:linear-gradient(135deg,#1a3fbf,#2952e3);color:#fff;margin-bottom:10px}
.btn.g{background:#fff;color:#333;border:1.5px solid #e0e4ee}.btn.r{background:#fff;color:#d6203a;border:1.5px solid #f3c1c9}.btn.t{background:#0fb8a0}.btn.s{width:auto;padding:12px 18px;margin:0}
.sec{font-size:17px;font-weight:700;padding:16px 16px 8px}.vc{border:0;font:inherit;cursor:pointer;text-align:center;border-radius:18px;background:linear-gradient(165deg,#222844,#0e1120 70%);color:#fff;padding:14px 10px 14px;box-shadow:0 4px 14px rgba(14,17,32,.18);transition:transform .15s}.vc:active{transform:scale(.97)}
.vc .veh{width:100%;height:auto;display:block;margin:0 auto 8px}.vc b{display:block;font-size:14px;font-weight:700;line-height:1.2}.vc small{display:block;color:#a9b0c2;font-size:12px;margin-top:4px}
.cgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 12px 6px}.rail{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 12px 10px;scrollbar-width:none}.rail::-webkit-scrollbar{display:none}.rail .vc{flex:0 0 62%;scroll-snap-align:start;padding:18px 12px 16px}
.vph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(165deg,#222844,#0e1120 70%)}.vph .veh{width:72%}
.card{background:#fff;border-radius:14px;margin:0 12px 12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.07);position:relative;cursor:pointer}.ph{height:150px;background:#f0f4ff;display:flex;align-items:center;justify-content:center;font-size:56px}.ph img{width:100%;height:100%;object-fit:cover}
.cb{padding:12px 14px}.ct{font-weight:700;font-size:15px}.cp{font-weight:800;color:#2952e3;font-size:18px;margin:3px 0 5px}.cm{font-size:12px;color:#888}.hrt{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;border:0;background:#fff;font-size:17px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.pad{padding:14px}.chips{display:flex;gap:8px;overflow-x:auto;padding:12px 12px 4px}.chip{white-space:nowrap;padding:8px 14px;border-radius:20px;border:1.5px solid #e0e4ee;background:#fff;font:inherit;font-size:13px;cursor:pointer}.chip.on{background:#2952e3;color:#fff;border-color:#2952e3}
.box{background:#fff;border-radius:14px;padding:16px;margin-bottom:12px}.lb{font-size:11px;font-weight:700;color:#555;letter-spacing:1px;margin-bottom:6px;display:block}.bt{font-size:13px;font-weight:700;color:#2952e3;text-transform:uppercase;margin-bottom:12px}
.err{color:#d6203a;font-size:13px;margin:-6px 0 12px}.nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:#fff;border-top:1px solid #e8eaf0;display:flex;align-items:center;height:calc(64px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px);z-index:50}
.ni{flex:1;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;font-size:11px;color:#999;cursor:pointer}.ni.on{color:#2952e3;font-weight:700}.ni span{font-size:21px}.plus{width:52px;height:52px;border-radius:16px;border:0;background:#2952e3;color:#fff;font-size:28px;margin-top:-18px;box-shadow:0 4px 14px rgba(41,82,227,.4);cursor:pointer}
.toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#1a1a2e;color:#fff;padding:12px 18px;border-radius:12px;font-size:14px;z-index:99;max-width:90%}
.gal{width:100%;height:240px;background:#e8ecf7;display:flex;align-items:center;justify-content:center;font-size:80px}.gal img{width:100%;height:100%;object-fit:cover}.th{display:flex;gap:6px;padding:8px;overflow-x:auto;background:#fff}.th img{width:64px;height:48px;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid transparent}.th img.on{border-color:#2952e3}
.sp{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sp div{background:#f6f7fb;border-radius:10px;padding:10px}.sp small{display:block;color:#888;font-size:11px}.sp b{font-size:14px}.pg{display:flex;gap:8px;flex-wrap:wrap}.pg div{position:relative}.pg img{width:78px;height:78px;object-fit:cover;border-radius:10px}.pg button{position:absolute;top:-6px;right:-6px;border:0;background:#d6203a;color:#fff;border-radius:50%;width:22px;height:22px;cursor:pointer}
.add{width:78px;height:78px;border:2px dashed #ccd3e8;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#99a;font-size:26px;cursor:pointer}.empty{text-align:center;padding:60px 20px;color:#999}.empty div{font-size:50px}.mi{background:#fff;border-radius:12px;padding:16px;margin-bottom:10px;display:flex;gap:12px;align-items:center;font-weight:600;cursor:pointer;border:0;width:100%;font:inherit}`;

export default function App() {
  const [ads, setAds] = useState([]);
  const [me, setMe] = useState(() => sb.session()?.me || null);
  const [favs, setFavs] = useState([]);
  const [view, setView] = useState({ n: "home" });
  const [q, setQ] = useState(""); const [cat, setCat] = useState(0); const [sort, setSort] = useState("new"); const [pmax, setPmax] = useState(""); const [fuel, setFuel] = useState(""); const [body, setBody] = useState("");
  const [toast, setToast] = useState(""); const tm = useRef();
  const say = m => { setToast(m); clearTimeout(tm.current); tm.current = setTimeout(() => setToast(""), 2400); };
  const go = (n, id) => { setView({ n, id }); window.scrollTo(0, 0); };
  const loadAds = async () => { try { setAds(await sb.ads()); } catch { say("Ne mogu učitati oglase."); } };
  const loadFavs = async () => { if (!sb.session()) return setFavs([]); try { setFavs(await sb.favs()); } catch { } };
  useEffect(() => { loadAds(); }, []);
  useEffect(() => { loadFavs(); }, [me?.id]);
  const toggleFav = async id => { if (!me) { say("Prijavi se za favorite."); return go("auth", "home"); } const on = favs.includes(id); setFavs(on ? favs.filter(x => x !== id) : [...favs, id]); try { await sb.fav(id, on); } catch { say("Greška, pokušaj ponovno."); loadFavs(); } };
  const need = n => me ? go(n) : go("auth", n);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    let r = ads.filter(a => (!cat || a.cat === cat) && (!t || `${a.make} ${a.model} ${a.city} ${a.year}`.toLowerCase().includes(t)) && (!pmax || a.price <= +pmax) && (!fuel || a.fuel === fuel) && (!body || a.body === body));
    return r.sort((a, b) => sort === "pa" ? a.price - b.price : sort === "pd" ? b.price - a.price : sort === "km" ? a.km - b.km : b.created - a.created);
  }, [ads, q, cat, sort, pmax, fuel, body]);

  const Card = ({ a }) => (
    <div className="card" onClick={() => go("ad", a.id)}>
      <div className="ph">{a.photos[0] ? <img src={a.photos[0]} alt={title(a)} /> : CE(a)}</div>
      <div className="cb"><div className="ct">{title(a)}</div><div className="cp">{eur(a.price)}</div><div className="cm">{a.year} • {a.km.toLocaleString("hr-HR")} km • {a.fuel} • {a.city}</div></div>
      <button className="hrt" aria-label="Favorit" onClick={e => { e.stopPropagation(); toggleFav(a.id); }}>{favs.includes(a.id) ? "❤️" : "🤍"}</button>
    </div>);
  const Head = ({ t, back }) => <div className="hd"><div className="top"><div style={{ fontWeight: 700, fontSize: 18 }}>{back && <span style={{ cursor: "pointer", marginRight: 10 }} onClick={() => go(back)}>←</span>}{t}</div></div></div>;

  // AUTH
  const Auth = () => {
    const [mode, setMode] = useState("in"); const [f, setF] = useState({ email: "", pass: "", name: "", phone: "" }); const [err, setErr] = useState("");
    const s = k => e => setF({ ...f, [k]: e.target.value });
    const submit = async () => {
      const email = f.email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Unesi ispravan email.");
      if (f.pass.length < 6) return setErr("Lozinka mora imati barem 6 znakova.");
      if (mode === "up" && f.name.trim().length < 2) return setErr("Unesi ime i prezime.");
      setErr("");
      try {
        const m = mode === "up" ? await sb.signUp(email, f.pass, f.name.trim(), f.phone.trim()) : await sb.signIn(email, f.pass);
        setMe(m); say(mode === "up" ? "Račun je kreiran 🎉" : "Dobrodošao/la, " + m.name.split(" ")[0]);
        go(view.id && view.id !== "auth" ? view.id : "home");
      } catch (e) { setErr(e.message); }
    };
    return (<><div className="hd" style={{ textAlign: "center", padding: "50px 20px 40px" }}><div className="logo" style={{ fontSize: 34 }}>Vozi<b>.hr</b></div><div style={{ opacity: .85 }}>Tržnica vozila</div></div>
      <div className="pad" style={{ padding: 20 }}>
        <div className="row" style={{ background: "#e8ebf2", borderRadius: 14, padding: 4, marginBottom: 22 }}>{[["in", "Prijava"], ["up", "Registracija"]].map(([k, l]) => <button key={k} className="chip" style={{ flex: 1, border: 0, background: mode === k ? "#fff" : "transparent", fontWeight: 600, padding: 11 }} onClick={() => { setMode(k); setErr(""); }}>{l}</button>)}</div>
        {mode === "up" && <><label className="lb">IME I PREZIME</label><input className="in" value={f.name} onChange={s("name")} autoComplete="name" /><label className="lb">TELEFON</label><input className="in" value={f.phone} onChange={s("phone")} placeholder="+385 9x xxx xxxx" inputMode="tel" /></>}
        <label className="lb">EMAIL</label><input className="in" type="email" value={f.email} onChange={s("email")} autoComplete="email" />
        <label className="lb">LOZINKA</label><input className="in" type="password" value={f.pass} onChange={s("pass")} autoComplete={mode === "in" ? "current-password" : "new-password"} onKeyDown={e => e.key === "Enter" && submit()} />
        {err && <div className="err">{err}</div>}
        <button className="btn" onClick={submit}>{mode === "in" ? "Prijavi se" : "Kreiraj račun"}</button>
        <button className="btn g" onClick={() => go("home")}>← Nastavi bez prijave</button></div></>);
  };

  // POST
  const Post = () => {
    const [f, setF] = useState({ cat: 1, body: "", make: "", model: "", year: "", km: "", fuel: "Dizel", gear: "Ručni", price: "", city: "", phone: me?.phone || "", desc: "" });
    const [ph, setPh] = useState([]); const [err, setErr] = useState({}); const [busy, setBusy] = useState(false);
    const s = k => e => setF({ ...f, [k]: e.target.value });
    const pick = async e => { setBusy(true); const out = []; for (const x of [...e.target.files].slice(0, 6 - ph.length)) { const d = await resize(x); if (d) out.push(d); } setPh([...ph, ...out]); setBusy(false); e.target.value = ""; };
    const submit = async () => {
      const e = {}; if (!f.make.trim()) e.make = "Unesi marku."; if (!f.model.trim()) e.model = "Unesi model.";
      if (!(+f.year >= 1930 && +f.year <= 2027)) e.year = "Godina 1930–2027."; if (!(+f.price > 0)) e.price = "Unesi cijenu."; if (!f.city.trim()) e.city = "Unesi grad.";
      if (!/^[+\d\s/()-]{6,}$/.test(f.phone)) e.phone = "Unesi ispravan telefon."; setErr(e); if (Object.keys(e).length) return say("Provjeri označena polja.");
      setBusy(true);
      try { const ad = await sb.addAd({ ...f, cat: +f.cat, year: +f.year, km: +f.km || 0, price: +f.price, make: f.make.trim(), model: f.model.trim(), city: f.city.trim() }, ph, me); setAds([ad, ...ads]); say("Oglas je objavljen ✅"); go("ad", ad.id); }
      catch (x) { say("Objava nije uspjela: " + x.message); }
      setBusy(false);
    };
    return (<><Head t="Predaj oglas" back="home" /><div className="pad">
      <div className="box"><div className="bt">📋 Osnovno</div><select className="sel" value={f.cat} onChange={s("cat")}>{CATS.map(c => <option key={c[0]} value={c[0]}>{c[2]}</option>)}</select>
        {+f.cat === 1 && <select className="sel" value={f.body} onChange={s("body")}><option value="">Vrsta karoserije (nije obavezno)</option>{BODY.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}
        <Fld f={f} s={s} err={err} k="make" ph="Marka (npr. Volkswagen)" /><Fld f={f} s={s} err={err} k="model" ph="Model (npr. Golf 7 1.6 TDI)" /><Fld f={f} s={s} err={err} k="year" ph="Godina (npr. 2018)" type="number" inputMode="numeric" /></div>
      <div className="box"><div className="bt">⚙️ Detalji</div><Fld f={f} s={s} err={err} k="km" ph="Kilometraža" type="number" inputMode="numeric" />
        <select className="sel" value={f.fuel} onChange={s("fuel")}>{["Dizel", "Benzin", "Hibrid", "Električni", "Plin"].map(x => <option key={x}>{x}</option>)}</select>
        <select className="sel" value={f.gear} onChange={s("gear")}><option>Ručni</option><option>Automatik</option></select></div>
      <div className="box"><div className="bt">💰 Cijena i kontakt</div><Fld f={f} s={s} err={err} k="price" ph="Cijena u €" type="number" inputMode="numeric" /><Fld f={f} s={s} err={err} k="city" ph="Grad" /><Fld f={f} s={s} err={err} k="phone" ph="Telefon za kontakt" type="tel" /></div>
      <div className="box"><div className="bt">📸 Fotografije ({ph.length}/6)</div><div className="pg">{ph.map((p, i) => <div key={i}><img src={p} alt="" /><button aria-label="Ukloni" onClick={() => setPh(ph.filter((_, j) => j !== i))}>×</button></div>)}
        {ph.length < 6 && <label className="add">{busy ? "…" : "+"}<input type="file" accept="image/*" multiple hidden onChange={pick} /></label>}</div></div>
      <div className="box"><div className="bt">📝 Opis</div><textarea className="ta" rows={5} placeholder="Opiši vozilo, servisnu povijest, opremu…" value={f.desc} onChange={s("desc")} /></div>
      <button className="btn" onClick={submit}>Objavi oglas</button></div></>);
  };

  // DETAIL
  const Detail = () => {
    const a = ads.find(x => x.id === view.id); const [i, setI] = useState(0);
    if (!a) return <><Head t="Oglas" back="home" /><div className="empty"><div>🔍</div>Oglas ne postoji.</div></>;
    const mine = me && a.owner === me.id, tel = (a.phone || "").replace(/[^\d+]/g, "");
    const share = async () => { const u = location.href; try { if (navigator.share) await navigator.share({ title: title(a), text: `${title(a)} – ${eur(a.price)}`, url: u }); else { await navigator.clipboard.writeText(u); say("Link kopiran"); } } catch { } };
    const del = async () => { if (window.confirm("Obrisati ovaj oglas?")) { try { await sb.delAd(a.id); setAds(ads.filter(x => x.id !== a.id)); say("Oglas obrisan"); go("home"); } catch (x) { say("Brisanje nije uspjelo: " + x.message); } } };
    return (<><div style={{ position: "relative" }}><div className="gal">{a.photos[i] ? <img src={a.photos[i]} alt={title(a)} /> : CE(a)}</div>
      <button className="ib" style={{ position: "absolute", top: 12, left: 12, background: "rgba(0,0,0,.5)" }} onClick={() => go("home")} aria-label="Natrag">←</button>
      <button className="hrt" onClick={() => toggleFav(a.id)}>{favs.includes(a.id) ? "❤️" : "🤍"}</button></div>
      {a.photos.length > 1 && <div className="th">{a.photos.map((p, j) => <img key={j} src={p} className={j === i ? "on" : ""} onClick={() => setI(j)} alt="" />)}</div>}
      <div className="pad"><div className="box"><div className="ct" style={{ fontSize: 20 }}>{title(a)}</div><div className="cp" style={{ fontSize: 24 }}>{eur(a.price)}</div><div className="cm">📍 {a.city}</div></div>
        <div className="box"><div className="bt">Specifikacije</div><div className="sp">{[["Godina", a.year], ["Kilometraža", a.km.toLocaleString("hr-HR") + " km"], ["Gorivo", a.fuel], ["Mjenjač", a.gear], ["Kategorija", CATS.find(c => c[0] === a.cat)[2]], ...(BN[a.body] ? [["Karoserija", BN[a.body]]] : []), ["Grad", a.city]].map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div></div>
        {a.desc && <div className="box"><div className="bt">Opis</div><div style={{ whiteSpace: "pre-wrap", lineHeight: 1.5, fontSize: 14 }}>{a.desc}</div></div>}
        <div className="box"><div className="bt">Prodavač</div><div style={{ fontWeight: 600, marginBottom: 12 }}>{a.ownerName || "Privatni prodavač"}</div>
          {tel ? <a href={"tel:" + tel}><button className="btn t">📞 Nazovi {a.phone}</button></a> : <div className="cm" style={{ marginBottom: 10 }}>Prodavač nije ostavio telefon.</div>}
          {a.ownerEmail && <a href={`mailto:${a.ownerEmail}?subject=${encodeURIComponent("Upit: " + title(a))}`}><button className="btn g">✉️ Pošalji email</button></a>}
          <button className="btn g" onClick={share}>🔗 Podijeli</button>{mine && <button className="btn r" onClick={del}>🗑️ Obriši oglas</button>}</div></div></>);
  };

  const Chips = () => <><div className="chips">{[[0, "Sve"], ...CATS.map(c => [c[0], c[2]])].map(([id, l]) => <button key={id} className={"chip" + (cat === id ? " on" : "")} onClick={() => { setCat(id); if (id !== 1) setBody(""); }}>{l}</button>)}</div>
    {cat === 1 && <div className="chips" style={{ paddingTop: 4 }}>{[["", "Sve karoserije"], ...BODY].map(([k, l]) => <button key={k} className={"chip" + (body === k ? " on" : "")} onClick={() => setBody(k)}>{l}</button>)}</div>}</>;
  const none = (e, t) => <div className="empty"><div>{e}</div><b>{t}</b></div>;
  const v = view.n;

  return (<div className="app"><style>{CSS}</style>
    {v === "home" && <><div className="hd"><div className="top"><div className="logo">Vozi<b>.hr</b></div><button className="ib" aria-label="Profil" onClick={() => go(me ? "profil" : "auth")}>👤</button></div>
      <div style={{ fontSize: 22, fontWeight: 700 }}>Pronađi savršeno vozilo</div><div style={{ fontSize: 13, opacity: .8, margin: "4px 0 14px" }}>{ads.length} oglasa diljem Hrvatske</div>
      <div className="row"><input className="in" placeholder="Marka, model, grad…" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && go("trazi")} /><button className="btn s" style={{ background: "#f5a623" }} onClick={() => go("trazi")}>Traži</button></div></div>
      <div style={{ background: "#fff", padding: 14 }}><button className="btn t" style={{ margin: 0 }} onClick={() => need("oglas")}>+ PREDAJ OGLAS</button></div>
      <div className="sec">Kategorije</div><div className="cgrid">{CATS.map(c => <button key={c[0]} className="vc" onClick={() => { setCat(c[0]); setBody(""); go("trazi"); }}><Vehicle k={c[3]} /><b>{c[2]}</b><small>{ads.filter(a => a.cat === c[0]).length} oglasa</small></button>)}</div>
      <div className="sec">Vrste vozila</div><div className="rail">{BODY.map(([k, l]) => <button key={k} className="vc" onClick={() => { setCat(1); setBody(k); go("trazi"); }}><Vehicle k={k} /><b>{l}</b><small>{ads.filter(a => a.body === k).length} oglasa</small></button>)}</div>
      <div className="sec">Novi oglasi</div>{!ads.length && none("🚗", "Još nema oglasa. Budi prvi!")}{[...ads].sort((a, b) => b.created - a.created).slice(0, 8).map(a => <Card key={a.id} a={a} />)}</>}
    {v === "trazi" && <><div className="hd"><div className="top"><div style={{ fontWeight: 700, fontSize: 18 }}>Pretraži oglase</div></div><input className="in" placeholder="Marka, model, grad…" value={q} onChange={e => setQ(e.target.value)} /></div><Chips />
      <div className="pad" style={{ paddingBottom: 0 }}><div className="row"><select className="sel" value={sort} onChange={e => setSort(e.target.value)}><option value="new">Najnovije</option><option value="pa">Cijena ↑</option><option value="pd">Cijena ↓</option><option value="km">Najmanje km</option></select>
        <select className="sel" value={fuel} onChange={e => setFuel(e.target.value)}><option value="">Sva goriva</option>{["Dizel", "Benzin", "Hibrid", "Električni", "Plin"].map(x => <option key={x}>{x}</option>)}</select></div>
        <input className="in" type="number" inputMode="numeric" placeholder="Maksimalna cijena (€)" value={pmax} onChange={e => setPmax(e.target.value)} />
        <div className="cm" style={{ marginBottom: 10 }}>{list.length} oglasa pronađeno {(q || cat || pmax || fuel || body) ? <a style={{ color: "#2952e3", cursor: "pointer" }} onClick={() => { setQ(""); setCat(0); setPmax(""); setFuel(""); setBody(""); }}>· Očisti filtere</a> : null}</div></div>
      {list.length ? list.map(a => <Card key={a.id} a={a} />) : none("🔍", "Nema rezultata")}</>}
    {v === "ad" && <Detail />}
    {v === "oglas" && (me ? <Post /> : <Auth />)}
    {v === "auth" && <Auth />}
    {v === "favoriti" && <><Head t="Moji favoriti" />{(() => { const l = ads.filter(a => favs.includes(a.id)); return l.length ? <div style={{ paddingTop: 12 }}>{l.map(a => <Card key={a.id} a={a} />)}</div> : none("🤍", "Nema spremljenih oglasa"); })()}</>}
    {v === "profil" && (me ? <><Head t="Moj profil" /><div className="pad"><div className="box"><b>{me.name}</b><div className="cm">{me.email}{me.phone && " • " + me.phone}</div></div>
      <div className="sec" style={{ padding: "4px 2px 8px" }}>Moji oglasi</div>{ads.filter(a => a.owner === me.id).length ? ads.filter(a => a.owner === me.id).map(a => <div key={a.id} style={{ margin: "0 -12px" }}><Card a={a} /></div>) : <div className="cm" style={{ marginBottom: 14 }}>Još nemaš oglasa.</div>}
      <button className="btn" onClick={() => go("oglas")}>+ Novi oglas</button><button className="btn g" onClick={() => go("favoriti")}>❤️ Favoriti ({favs.length})</button>
      <button className="btn r" onClick={() => { sb.out(); setMe(null); setFavs([]); say("Odjavljen/a si"); go("home"); }}>Odjavi se</button></div></> : <Auth />)}
    <div className="nav">{[["home", "🏠", "Početna"], ["trazi", "🔍", "Traži"]].map(([k, i, l]) => <button key={k} className={"ni" + (v === k ? " on" : "")} onClick={() => go(k)}><span>{i}</span>{l}</button>)}
      <button className="plus" aria-label="Predaj oglas" onClick={() => need("oglas")}>+</button>
      {[["favoriti", "🤍", "Favoriti"], ["profil", "👤", "Profil"]].map(([k, i, l]) => <button key={k} className={"ni" + (v === k ? " on" : "")} onClick={() => go(k)}><span>{i}</span>{l}</button>)}</div>
    {toast && <div className="toast" role="status">{toast}</div>}</div>);
}
