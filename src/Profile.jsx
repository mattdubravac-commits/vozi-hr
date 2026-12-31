// Moj profil i javni profil prodavača
import { useState } from "react";
import { Ic } from "./icons.jsx";
import { eur, resize, pwCheck, pwScore, qOfAd } from "./data.js";
import { openLayer, closeLayer } from "./nav.js";

const GEN = ["siječnja", "veljače", "ožujka", "travnja", "svibnja", "lipnja", "srpnja", "kolovoza", "rujna", "listopada", "studenoga", "prosinca"];
export const since = t => { const d = new Date(t); return GEN[d.getMonth()] + " " + d.getFullYear() + "."; };
export const initials = n => (n || "P").trim().split(/[\s._-]+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
const n2 = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };

export const PROFILE_CSS = `
.phd{padding:16px 16px 22px}.phd .ptl{font-weight:700;font-size:var(--fs-lg);margin-bottom:16px;display:flex;align-items:center;gap:10px}.phd .ptl button{border:0;background:none;color:inherit;display:flex;padding:0;cursor:pointer}
.pme{display:flex;align-items:center;gap:14px}.av.big{width:64px;height:64px;font-size:var(--fs-xl);background:var(--lime);color:var(--ink);box-shadow:0 0 0 3px rgba(255,255,255,.25)}.pme b{display:block;font-size:var(--fs-xl);line-height:1.2}.pme small{display:block;opacity:.85;font-size:var(--fs-sm);margin-top:2px}.pme .addph{border:0;background:none;color:var(--lime);font:inherit;font-size:var(--fs-sm);font-weight:700;padding:0;margin-top:3px;cursor:pointer}
.pstats{display:flex;gap:8px;margin-top:18px}.pstats>*{flex:1;background:rgba(255,255,255,.12);border:0;border-radius:14px;padding:10px 6px;text-align:center;color:inherit;font:inherit}.pstats b{display:block;font-size:var(--fs-xl)}.pstats span{font-size:var(--fs-xs);opacity:.85}
.ptabs{display:flex;gap:6px;margin:4px 0 12px}.ptabs button{border:1.5px solid #e0e4ee;background:#fff;border-radius:20px;padding:8px 14px;font:inherit;font-size:var(--fs-sm);font-weight:600;color:#5b6275;cursor:pointer}.ptabs button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.psec{display:flex;align-items:center;justify-content:space-between;margin:6px 2px 10px}.psec b{font-size:var(--fs-lg)}.psec button{border:0;background:var(--lime);color:var(--ink);border-radius:20px;padding:8px 14px;font:inherit;font-weight:700;font-size:var(--fs-sm);display:flex;align-items:center;gap:4px;cursor:pointer}
.renew{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:10px;border:0;border-radius:12px;padding:10px;background:var(--lime);color:var(--ink);font:inherit;font-weight:800;font-size:var(--fs-sm);cursor:pointer}.mi2 small+small{display:block;margin-top:3px}
.logoup{display:flex;align-items:center;gap:12px;border:1.5px dashed #c9cfdd;border-radius:14px;padding:10px;cursor:pointer;margin-bottom:12px;color:#5d6478;font-weight:600}.logoup img{width:56px;height:56px;object-fit:contain;border-radius:10px;background:#fff}.logoup svg{width:56px;height:30px}
img.av.big.logo{object-fit:contain;background:#fff;padding:4px;box-sizing:border-box}.pme b svg,.sel2 b svg{vertical-align:-3px;margin-left:6px;color:var(--lime)}.vt2{display:flex!important;justify-content:center;align-items:center;gap:5px;margin-top:4px;color:var(--lime)!important;font-weight:700}
.bizc{display:flex;flex-direction:column;gap:6px;margin-top:12px;font-size:var(--fs-sm);background:rgba(255,255,255,.12);border-radius:14px;padding:10px 14px;text-align:left}.bizc span,.bizc a{display:flex;gap:7px;align-items:center;color:inherit;text-decoration:none}
.rt2{display:flex!important;justify-content:center;align-items:center;gap:5px;margin-top:4px;color:#ffd24a!important;font-weight:800}
.pwm{display:flex;align-items:center;gap:10px;margin:-4px 0 12px;font-size:var(--fs-xs);color:#6b7290}.pwm i{flex:none;width:70px;height:6px;border-radius:3px;background:#e3e6ee;overflow:hidden}.pwm em{display:block;height:100%;border-radius:3px;width:33%;background:#e5484d}.pwm.s2 em{width:66%;background:#f5a524}.pwm.s3 em{width:100%;background:#16a34a}.pwm.s1 span{color:#c62828}html.dark .pwm i{background:#2c3040}html.dark .pwm.s1 span{color:#ff8a8a}
.rsp2{color:#fff!important;opacity:.9;font-weight:600!important}
.qtip{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;border:0;background:#f2f5ff;border-radius:12px;padding:9px 10px;font:inherit;text-align:left;color:inherit;cursor:pointer}.qtip>span:nth-child(2){flex:1;min-width:0}.qtip b{display:block;font-size:var(--fs-sm)}.qtip small{display:block;font-size:var(--fs-xs);color:var(--mut);line-height:1.35}.qtip svg{transform:rotate(180deg);color:var(--mut);flex:none}
.qsc{flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:var(--fs-sm);background:#fff3d6;color:#8a5a00}.qsc.lo{background:#fde2e2;color:#a3242b}.qsc.hi{background:#e3f7e8;color:#17703a}
html.dark .qtip{background:#232838}html.dark .qsc{background:#3a2f12;color:#ffd77a}html.dark .qsc.lo{background:#3d1f24;color:#ff9aa2}html.dark .qsc.hi{background:#173322;color:#7be0a0}
.shp{margin-top:12px;border:1.5px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-size:var(--fs-sm);font-weight:700;display:inline-flex;align-items:center;gap:6px;cursor:pointer}
.mrow{background:#fff;border-radius:16px;padding:10px;margin-bottom:10px;box-shadow:0 2px 10px rgba(20,30,70,.05)}.mtop{display:flex;gap:12px;cursor:pointer}.mth{width:96px;height:72px;border-radius:12px;overflow:hidden;flex:none;background:#e8ecf7;display:flex;align-items:center;justify-content:center}.mth img{width:100%;height:100%;object-fit:cover}.mth svg{width:86px}
.mi2{min-width:0;flex:1}.mi2 b{display:block;font-size:var(--fs-md);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mi2 .mp{font-weight:800;color:var(--brand);font-size:var(--fs-md);margin:2px 0}.mi2 small{color:var(--mut);font-size:var(--fs-xs);display:flex;align-items:center;gap:6px}
.pill{font-size:var(--fs-xs);font-weight:800;padding:3px 8px;border-radius:20px;background:#eaf7d0;color:#3d6b00;letter-spacing:.3px}.pill.sold{background:#eceef3;color:#6b7186}.pill.hid{background:#fdecea;color:#b42318}.bizst{display:flex;gap:8px;align-items:flex-start;background:#fff7e0;color:#7a5a00;border-radius:12px;padding:10px 12px;font-size:var(--fs-sm);line-height:1.4;margin:0 0 12px}.bizst.ok{background:#e8f7ee;color:#146c3a}.bizst svg{flex:none;margin-top:1px}
.mact{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;border-top:1px solid #eef0f5;padding-top:10px}.mact button{flex:1 1 28%;border:0;background:var(--bg);border-radius:10px;padding:9px 4px;font:inherit;font-size:var(--fs-sm);font-weight:600;color:#2b3142;display:flex;align-items:center;justify-content:center;gap:5px;cursor:pointer}.mact button.red{color:#d6203a}
.pempty{text-align:center;color:var(--mut);font-size:var(--fs-sm);padding:22px 10px;background:#fff;border-radius:16px;margin-bottom:10px}
.publ{display:flex;align-items:center;justify-content:center;gap:6px;border:0;background:none;font:inherit;font-weight:700;color:var(--brand);font-size:var(--fs-sm);margin:4px auto 18px;cursor:pointer}
.slist{background:#fff;border-radius:16px;overflow:hidden;margin-bottom:14px}.slist>button,.slist>div{width:100%;display:flex;align-items:center;gap:12px;padding:15px 16px;border:0;border-bottom:1px solid #eef0f5;background:none;font:inherit;font-size:var(--fs-md);color:#1f2433;text-align:left;cursor:pointer}.slist>*:last-child{border-bottom:0}.slist .si2{width:34px;height:34px;border-radius:10px;background:#f0f2f7;display:flex;align-items:center;justify-content:center;color:#3a4156;flex:none}.slist .sx{flex:1}.slist .sx small{display:block;color:var(--mut);font-size:var(--fs-xs)}.slist .chev{color:#b5bac8;transform:rotate(180deg);display:flex}.slist .red,.slist .red .si2{color:#d6203a}
.slist .seg{margin-top:8px}.slist .sblock{display:block;cursor:default}
.sttl{font-size:var(--fs-xs);font-weight:700;color:var(--mut);letter-spacing:1px;margin:18px 4px 8px}
.sheetf{padding:18px}.sheetf .btn{margin-top:8px}
.sel2{text-align:center;padding:22px 16px 18px}.sel2 .av.big{margin:0 auto 10px}.sel2 b{font-size:var(--fs-xl);display:block}.sel2 small{display:block;opacity:.85;margin-top:3px}
.wide .prof2{max-width:760px;margin:0 auto}.wide .phd>.ptl,.wide .phd>.pme,.wide .phd>.pstats{max-width:728px;margin-left:auto;margin-right:auto}
html.dark .mrow,html.dark .slist,html.dark .pempty{background:var(--dk-surface)!important;box-shadow:none!important}html.dark .mi2 .mp{color:var(--lime)}html.dark .mact{border-color:#2a2f40}html.dark .mact button{background:var(--dk-surface-2);color:#e6e8f0}html.dark .mact button.red{color:#ff6b7f}
html.dark .slist>button,html.dark .slist>div{color:#eef0f6;border-color:#2a2f40}html.dark .slist .si2{background:var(--dk-surface-2);color:#c9cede}html.dark .slist .red,html.dark .slist .red .si2{color:#ff6b7f}html.dark .ptabs button{background:var(--dk-surface);border-color:#2a2f40;color:#9aa1b5}html.dark .ptabs button.on{background:var(--lime);border-color:var(--lime);color:var(--ink)}html.dark .publ{color:var(--lime)}html.dark .pill{background:#2b3312;color:var(--lime)}html.dark .pill.sold{background:var(--dk-surface-2);color:#9aa1b5}.pill.hid{background:#3a1d1b;color:#ffb4aa}.bizst{background:#3a3016;color:#f5d98a}.bizst.ok{background:#16301f;color:#9be3b5}html.dark .mth{background:var(--dk-surface-2)}`;

// Prozor preko cijelog ekrana; tipka natrag ga zatvara
const useSheet = () => {
  const [s, setS] = useState(null);
  return [s, v => { setS(v); openLayer(() => setS(null)); }, () => { setS(null); closeLayer(); }];
};
const Sheet = ({ title, onClose, children }) => <div className="lsheet" role="dialog"><div className="lsh"><button className="ib" aria-label="Zatvori" onClick={onClose}><Ic n="x" /></button><b>{title}</b></div><div className="sheetf wrap">{children}</div></div>;

const EditProfile = ({ me, onSave, onDone }) => {
  const [f, setF] = useState({ name: me.name || "", phone: me.phone || "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const save = async () => {
    const name = f.name.trim().replace(/\s+/g, " "), phone = f.phone.trim();
    if (!/^[\p{L}\d._ -]{3,30}$/u.test(name)) return setErr("Korisničko ime: 3–30 znakova – slova, brojevi, razmak i . _ -");
    if (phone && !/^[+\d\s/()-]{6,}$/.test(phone)) return setErr("Unesi ispravan broj telefona.");
    setBusy(true); setErr("");
    try { await onSave({ name, phone }); onDone(); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  return <><label className="lb">KORISNIČKO IME</label><input className="in" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="username" />
    <label className="lb">TELEFON</label><input className="in" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="+385 9x xxx xxxx" inputMode="tel" autoComplete="tel" />
    <label className="lb">EMAIL</label><input className="in" value={me.email} disabled />
    <p className="anote">Korisničko ime vidi se u svim tvojim oglasima. Telefon u postojećim oglasima mijenjaš u svakom oglasu (Uredi oglas).</p>
    {err && <div className="err">{err}</div>}<button className="btn ab" disabled={busy} onClick={save}>{busy ? "Spremanje…" : "Spremi promjene"}</button></>;
};

// Poslovni račun (autokuća): naziv, logo, adresa, radno vrijeme
const BizForm = ({ prof, onSave, onDone }) => {
  const [f, setF] = useState({ biz: !!prof?.biz, company: prof?.company || "", address: prof?.address || "", hours: prof?.hours || "", web: prof?.web || "", logo: prof?.logo || "" });
  const [logoData, setLogoData] = useState(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const pick = async e => { const x = e.target.files?.[0]; if (x) setLogoData(await resize(x)); e.target.value = ""; };
  const save = async () => {
    if (f.biz && f.company.trim().length < 2) return setErr("Upiši naziv autokuće ili tvrtke.");
    setBusy(true); setErr("");
    try { await onSave({ biz: f.biz, company: f.company.trim() || null, address: f.address.trim() || null, hours: f.hours.trim() || null, web: f.web.trim() || null, logo: f.logo || null }, logoData); onDone(); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const I = (k, l, ph) => <><label className="lb" htmlFor={"bz-" + k}>{l}</label><input id={"bz-" + k} className="in" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} placeholder={ph} maxLength={k === "company" ? 80 : 160} /></>;
  return <>
    <div className="slist" style={{ margin: "0 0 14px" }}><div style={{ cursor: "default" }}><span className="si2"><Ic n="shop" s={18} /></span><span className="sx">Poslovni račun<small>Za autokuće i obrte – oznaka „Autokuća“ na oglasima</small></span>
      <button className={"tgl" + (f.biz ? " on" : "")} aria-label="Poslovni račun" onClick={() => setF({ ...f, biz: !f.biz })} /></div></div>
    {f.biz && <>
      <div className={"bizst" + (prof?.biz && prof?.biz_ok && f.company.trim() === (prof.company || "") ? " ok" : "")}>{prof?.biz && prof?.biz_ok && f.company.trim() === (prof.company || "") ? <><Ic n="check" s={16} w={3} />Autokuća je odobrena – oznaka „Autokuća” vidi se na tvojim oglasima.</> : <><Ic n="clock" s={16} />Nakon spremanja administrator provjerava podatke i odobrava autokuću (obično unutar jednog dana). Promjena naziva tvrtke ponovno se provjerava.</>}</div>
      <label className="lb">LOGO</label>
      <label className="logoup">{logoData || f.logo ? <img src={logoData || f.logo} alt="" /> : <Ic n="camera" s={26} />}<span>{logoData || f.logo ? "Promijeni logo" : "Dodaj logo"}</span><input type="file" accept="image/*" hidden onChange={pick} /></label>
      {I("company", "NAZIV AUTOKUĆE / TVRTKE", "npr. Automobili Uzelac d.o.o.")}
      {I("address", "ADRESA", "Ulica i broj, grad")}
      {I("hours", "RADNO VRIJEME", "npr. Pon–Pet 8–17, Sub 8–13")}
      {I("web", "WEB STRANICA", "npr. www.mojaautokuca.hr")}
    </>}
    {err && <div className="err">{err}</div>}<button className="btn ab" disabled={busy} onClick={save}>{busy ? "Spremanje…" : "Spremi"}</button></>;
};

// Potvrda broja telefona SMS kodom
const PhoneVerify = ({ me, onSend, onVerify, onDone }) => {
  const [ph, setPh] = useState(me.phone || ""); const [code, setCode] = useState(""); const [sent, setSent] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const intl = v => { let d = v.replace(/[^\d+]/g, ""); if (d.startsWith("00")) d = "+" + d.slice(2); if (d.startsWith("0")) d = "+385" + d.slice(1); if (!d.startsWith("+")) d = "+" + d; return d; };
  const send = async () => { const p = intl(ph); if (p.length < 10) return setErr("Unesi ispravan broj mobitela."); setBusy(true); setErr(""); try { await onSend(p); setSent(true); } catch (e) { setErr(/sms|provider|phone/i.test(e.message) ? "Slanje SMS-a još nije uključeno. Pokušaj kasnije." : e.message); } finally { setBusy(false); } };
  const verify = async () => { if (code.trim().length < 4) return setErr("Upiši kod iz SMS-a."); setBusy(true); setErr(""); try { await onVerify(intl(ph), code.trim()); onDone(); } catch (e) { setErr(/expired|invalid|token/i.test(e.message) ? "Kod nije ispravan ili je istekao." : e.message); } finally { setBusy(false); } };
  return <>
    <p className="anote" style={{ marginTop: 0 }}>Poslat ćemo ti SMS s kodom. Nakon potvrde uz tvoje ime i oglase piše <b>„Potvrđen broj telefona“</b>, što kupcima daje više povjerenja.</p>
    <label className="lb">BROJ MOBITELA</label><input className="in" value={ph} onChange={e => setPh(e.target.value)} placeholder="+385 9x xxx xxxx" inputMode="tel" disabled={sent} />
    {sent && <><label className="lb">KOD IZ SMS-A</label><input className="in" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" onKeyDown={e => e.key === "Enter" && verify()} /></>}
    {err && <div className="err">{err}</div>}
    {sent ? <><button className="btn ab" disabled={busy} onClick={verify}>{busy ? "Provjeravam…" : "Potvrdi"}</button><button className="lnk" style={{ margin: "10px auto 0", display: "block" }} onClick={() => { setSent(false); setCode(""); }}>Promijeni broj ili pošalji ponovno</button></>
      : <button className="btn ab" disabled={busy} onClick={send}>{busy ? "Šaljem…" : "Pošalji SMS kod"}</button>}
  </>;
};

// Pokazatelj jačine nove lozinke
export const PwMeter = ({ p }) => { const sc = pwScore(p), e = p && pwCheck(p); if (!p) return null; return <div className={"pwm s" + sc}><i><em /></i><span>{e || (sc === 3 ? "Jaka lozinka" : "Dobra lozinka – duža ili s velikim slovom i znakom je još jača")}</span></div>; };

const ChangePass = ({ onSave, onDone }) => {
  const [f, setF] = useState({ cur: "", nw: "" }); const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!f.cur) return setErr("Upiši trenutnu lozinku."); if (pwCheck(f.nw)) return setErr(pwCheck(f.nw));
    setBusy(true); setErr("");
    try { await onSave(f.cur, f.nw); onDone(); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const t = show ? "text" : "password";
  return <><label className="lb">TRENUTNA LOZINKA</label><div className="af"><input className="in" type={t} value={f.cur} onChange={e => setF({ ...f, cur: e.target.value })} autoComplete="current-password" /></div>
    <label className="lb">NOVA LOZINKA</label><div className="af"><input className="in" type={t} value={f.nw} onChange={e => setF({ ...f, nw: e.target.value })} placeholder="Najmanje 8 znakova, slovo i broj" autoComplete="new-password" onKeyDown={e => e.key === "Enter" && save()} /><button type="button" className="eye" aria-label="Prikaži lozinke" onClick={() => setShow(!show)}><Ic n={show ? "eyeoff" : "eye"} s={20} /></button></div><PwMeter p={f.nw} />
    {err && <div className="err">{err}</div>}<button className="btn ab" disabled={busy} onClick={save}>{busy ? "Spremanje…" : "Promijeni lozinku"}</button></>;
};

export function Profile({ me, ads, favs, theme, pickTheme, go, thumb, api }) {
  const mine = ads.filter(a => a.owner === me.id), act = mine.filter(a => !a.sold), sold = mine.filter(a => a.sold);
  const [tab, setTab] = useState("act"); const [sheet, openSheet, closeSheet] = useSheet();
  const [delAsk, setDelAsk] = useState(false); const [delBusy, setDelBusy] = useState(false);
  const list = tab === "act" ? act : sold;
  return <>
    <div className="hd phd"><div className="ptl">Moj profil</div>
      <div className="pme">{api.myProf?.biz && api.myProf.logo ? <img className="av big logo" src={api.myProf.logo} alt="" /> : <span className="av big">{initials(me.name)}</span>}<div style={{ minWidth: 0 }}><b>{me.name}{api.myProf?.phone_verified && <Ic n="badge" s={18} />}</b>{api.myProf?.biz && api.myProf.company && <small style={{ fontWeight: 700 }}>{api.myProf.company}</small>}<small>{me.email}</small>
        {me.phone ? <small>{api.fmtTel(me.phone)}</small> : <button className="addph" onClick={() => openSheet("edit")}>+ Dodaj broj telefona</button>}
        {me.since && <small>Član od {since(me.since)}</small>}</div></div>
      <div className="pstats"><button onClick={() => setTab("act")}><b>{act.length}</b><span>{n2(act.length, "aktivan", "aktivna", "aktivnih")}</span></button><button onClick={() => setTab("sold")}><b>{sold.length}</b><span>{n2(sold.length, "prodan", "prodana", "prodanih")}</span></button><button onClick={() => go("favoriti")}><b>{favs.length}</b><span>{n2(favs.length, "favorit", "favorita", "favorita")}</span></button></div></div>
    <div className="pad prof2">
      <div className="psec"><b>Moji oglasi</b><button onClick={() => go("oglas")}><Ic n="plus" s={16} w={2.6} />Novi oglas</button></div>
      <div className="ptabs"><button className={tab === "act" ? "on" : ""} onClick={() => setTab("act")}>Aktivni ({act.length})</button><button className={tab === "sold" ? "on" : ""} onClick={() => setTab("sold")}>Prodani ({sold.length})</button></div>
      {list.length ? list.map(a => <div key={a.id} className="mrow">
        <div className="mtop" onClick={() => go("ad", a.id)}><div className="mth">{thumb(a)}</div>
          <div className="mi2"><b>{a.make} {a.model}</b><div className="mp">{eur(a.price)}</div><small><span className={"pill" + (a.hidden ? " hid" : a.sold || a.expired ? " sold" : "")}>{a.hidden ? "UKLONJEN" : a.sold ? "PRODANO" : a.expired ? "ISTEKAO" : "AKTIVAN"}</span>{api.ago(a.created)}{a.views > 0 && <><Ic n="eye" s={13} />{a.views}</>}</small>{!a.sold && !a.expired && a.expires > 0 && (a.expires - Date.now()) < 14 * 864e5 && <small style={{ color: "#c2410c", fontWeight: 600 }}>Ističe za {Math.max(1, Math.ceil((a.expires - Date.now()) / 864e5))} d.</small>}{a.oldPrice > a.price && !a.sold && <small style={{ color: "#16a34a", fontWeight: 700 }}>↓ Snižena cijena</small>}{a.hidden && <small style={{ color: "#c0392b", fontWeight: 600 }}>Razlog: {a.hiddenReason || "nije naveden"}</small>}</div></div>
        {!a.sold && !a.hidden && (q => q.score < 80 && <button className="qtip" onClick={() => go("uredi", a.id)}><span className={"qsc" + (q.score < 50 ? " lo" : "")}>{q.score}%</span><span><b>Kvaliteta oglasa</b><small>{q.tips[0]?.t}</small></span><Ic n="back" s={16} /></button>)(qOfAd(a))}
        {!a.sold && (a.expired || (a.expires > 0 && a.expires - Date.now() < 14 * 864e5)) && <button className="renew" onClick={() => api.renew(a)}><Ic n="undo" s={15} />Obnovi oglas na 60 dana</button>}
        <div className="mact"><button onClick={() => go("statistika", a.id)}><Ic n="eye" s={15} />Statistika</button><button onClick={() => go("uredi", a.id)}><Ic n="edit" s={15} />Uredi</button><button onClick={() => api.copy(a)}><Ic n="plus" s={15} />Kopiraj</button><button onClick={() => api.setSold(a)}><Ic n={a.sold ? "undo" : "tag"} s={15} />{a.sold ? "U prodaju" : "Prodano"}</button><button className="red" onClick={() => api.delAd(a)}><Ic n="trash" s={15} />Obriši</button></div>
      </div>) : <div className="pempty">{tab === "act" ? "Nemaš aktivnih oglasa." : "Još nemaš prodanih oglasa."}</div>}
      {mine.length > 0 && <button className="publ" onClick={() => go("prodavac", me.id)}><Ic n="eye" s={16} />Kako kupci vide moj profil</button>}

      <div className="sttl">RAČUN</div>
      <div className="slist">
        <button onClick={() => openSheet("edit")}><span className="si2"><Ic n="user" s={18} /></span><span className="sx">Uredi profil<small>Korisničko ime i telefon</small></span><span className="chev"><Ic n="back" s={18} /></span></button>
        <button onClick={() => openSheet("biz")}><span className="si2"><Ic n="shop" s={18} /></span><span className="sx">Poslovni račun<small>{api.myProf?.biz ? (api.myProf.company || "Autokuća") + (api.myProf.biz_ok ? " · uključen" : " · čeka odobrenje") : "Za autokuće – logo, adresa, radno vrijeme"}</small></span><span className="chev"><Ic n="back" s={18} /></span></button>
        {api.myProf?.biz && <button onClick={() => openSheet("import")}><span className="si2"><Ic n="download" s={18} /></span><span className="sx">Uvoz oglasa (CSV)<small>Više oglasa odjednom iz Excela</small></span><span className="chev"><Ic n="back" s={18} /></span></button>}
        {api.myProf?.biz && <button onClick={api.exporter}><span className="si2"><Ic n="download" s={18} /></span><span className="sx">Izvoz mojih oglasa (CSV)<small>Svi oglasi s pregledima, favoritima i klikovima</small></span><span className="chev"><Ic n="back" s={18} /></span></button>}
        <button onClick={() => !api.myProf?.phone_verified && openSheet("phone")}><span className="si2"><Ic n="badge" s={18} /></span><span className="sx">Potvrda telefona<small>{api.myProf?.phone_verified ? "Broj je potvrđen ✓" : "Potvrdi broj SMS kodom"}</small></span>{!api.myProf?.phone_verified && <span className="chev"><Ic n="back" s={18} /></span>}</button>
        <button onClick={() => openSheet("pass")}><span className="si2"><Ic n="lock" s={18} /></span><span className="sx">Promijeni lozinku</span><span className="chev"><Ic n="back" s={18} /></span></button>
        <button onClick={() => go("favoriti")}><span className="si2"><Ic n="heart" s={18} /></span><span className="sx">Favoriti<small>{favs.length} {n2(favs.length, "spremljen oglas", "spremljena oglasa", "spremljenih oglasa")}</small></span><span className="chev"><Ic n="back" s={18} /></span></button>
      </div>
      {api.isAdmin && <><div className="sttl">ADMINISTRATOR</div><div className="slist"><button onClick={() => go("admin")}><span className="si2"><Ic n="shield" s={18} /></span><span className="sx">Administracija<small>Svi oglasi i korisnici, brisanje i blokiranje</small></span><span className="chev"><Ic n="back" s={18} /></span></button></div></>}
      <div className="sttl">IZGLED</div>
      <div className="slist"><div className="sblock"><div className="seg">{[["auto", "auto", "Automatski"], ["light", "sun", "Svijetla"], ["dark", "moon", "Tamna"]].map(([k, i, l]) => <button key={k} className={theme === k ? "on" : ""} onClick={() => pickTheme(k)}><Ic n={i} s={16} />{l}</button>)}</div>
        <div className="cm" style={{ marginTop: 8 }}>{theme === "auto" ? "Prati postavke mobitela." : theme === "dark" ? "Uvijek tamna tema." : "Uvijek svijetla tema."}</div></div></div>
      <div className="sttl">OSTALO</div>
      <div className="slist">
        <button onClick={() => go("cjenik")}><span className="si2"><Ic n="tag" s={18} /></span><span className="sx">Cjenik oglasa<small>Isticanje oglasa i paketi za autokuće</small></span><span className="chev"><Ic n="back" s={18} /></span></button>
        <button onClick={() => go("uvjeti")}><span className="si2"><Ic n="shield" s={18} /></span><span className="sx">Uvjeti korištenja</span><span className="chev"><Ic n="back" s={18} /></span></button>
        <button onClick={() => go("privatnost")}><span className="si2"><Ic n="eye" s={18} /></span><span className="sx">Politika privatnosti</span><span className="chev"><Ic n="back" s={18} /></span></button>
        <button className="red" onClick={api.logout}><span className="si2"><Ic n="out" s={18} /></span><span className="sx">Odjavi se</span></button>
      </div>
      {!delAsk ? <button className="adel" onClick={() => setDelAsk(true)}><Ic n="trash" s={16} />Obriši račun</button> : <div className="box delbox"><b>Obrisati račun?</b>
        <p>Trajno se brišu tvoj račun, {mine.length ? api.pl(mine.length) : "oglasi"}, fotografije, favoriti i poruke. To se ne može poništiti.</p>
        <button className="btn delyes" disabled={delBusy} onClick={async () => { setDelBusy(true); try { await api.deleteAccount(); } finally { setDelBusy(false); } }}>{delBusy ? "Brisanje…" : "Da, obriši račun"}</button>
        <button className="btn g" style={{ marginBottom: 0 }} onClick={() => setDelAsk(false)}>Odustani</button></div>}
    </div>
    {sheet === "edit" && <Sheet title="Uredi profil" onClose={closeSheet}><EditProfile me={me} onSave={api.saveProfile} onDone={closeSheet} /></Sheet>}
    {sheet === "pass" && <Sheet title="Promijeni lozinku" onClose={closeSheet}><ChangePass onSave={api.changePass} onDone={closeSheet} /></Sheet>}
    {sheet === "import" && <Sheet title="Uvoz oglasa" onClose={closeSheet}>{api.importer(closeSheet)}</Sheet>}
    {sheet === "biz" && <Sheet title="Poslovni račun" onClose={closeSheet}><BizForm prof={api.myProf} onSave={api.saveBiz} onDone={closeSheet} /></Sheet>}
    {sheet === "phone" && <Sheet title="Potvrda telefona" onClose={closeSheet}><PhoneVerify me={me} onSend={api.phoneSend} onVerify={api.phoneVerify} onDone={closeSheet} /></Sheet>}
  </>;
}

// Javni profil prodavača: svi njegovi oglasi
export function Seller({ id, ads, me, loaded, back, Card, prof, rating, reviews, resp }) {
  const list = ads.filter(a => String(a.owner) === String(id)), act = list.filter(a => !a.sold), sold = list.filter(a => a.sold);
  const biz = prof?.biz, name = (biz && prof.company) || list[0]?.ownerName || "Privatni prodavač", first = Math.min(...list.map(a => a.created));
  return <>
    <div className="hd"><div className="ptl" style={{ fontWeight: 700, fontSize: 18, display: "flex", alignItems: "center", gap: 10 }}><button className="ib" aria-label="Natrag" onClick={back}><Ic n="back" /></button>Prodavač</div>
      <div className="sel2">{biz && prof.logo ? <img className="av big logo" src={prof.logo} alt="" /> : <span className="av big">{initials(name)}</span>}<b>{list.length || biz ? name : loaded ? "Prodavač nije pronađen" : "Učitavanje…"}{prof?.phone_verified && <Ic n="badge" s={18} />}</b>
        {list.length > 0 && <small>{biz ? "Autokuća" : "Privatni prodavač"} · oglašava od {since(first)}</small>}
        {prof?.phone_verified && <small className="vt2"><Ic n="badge" s={14} />Potvrđen broj telefona</small>}
        {resp && <small className="vt2 rsp2"><Ic n="clock" s={14} />{resp}</small>}
        {rating?.n > 0 && <small className="rt2"><Ic n="star" s={15} fill="currentColor" />{rating.avg.toLocaleString("hr-HR", { maximumFractionDigits: 1 })} · {rating.n} {rating.n === 1 ? "ocjena" : rating.n % 10 >= 2 && rating.n % 10 <= 4 && (rating.n % 100 < 12 || rating.n % 100 > 14) ? "ocjene" : "ocjena"}</small>}
        {biz && (prof.address || prof.hours || prof.web) && <div className="bizc">{prof.address && <span><Ic n="pin" s={15} />{prof.address}</span>}{prof.hours && <span><Ic n="clock" s={15} />{prof.hours}</span>}{prof.web && <a href={/^https?:/.test(prof.web) ? prof.web : "https://" + prof.web} target="_blank" rel="noreferrer nofollow"><Ic n="share" s={15} />{prof.web.replace(/^https?:\/\//, "")}</a>}</div>}
        {list.length > 0 && <button className="shp" onClick={async () => { const u = location.href; try { if (navigator.share) await navigator.share({ title: name + " – oglasi na Vozi.hr", url: u }); else { await navigator.clipboard.writeText(u); alert("Poveznica je kopirana"); } } catch { /* odustao */ } }}><Ic n="share" s={15} />{biz ? "Podijeli ponudu autokuće" : "Podijeli profil"}</button>}</div>
      {list.length > 0 && <div className="pstats" style={{ maxWidth: 420, margin: "0 auto" }}><div><b>{act.length}</b><span>{n2(act.length, "aktivan oglas", "aktivna oglasa", "aktivnih oglasa")}</span></div><div><b>{sold.length}</b><span>{n2(sold.length, "prodano vozilo", "prodana vozila", "prodanih vozila")}</span></div></div>}</div>
    <div className="wrap" style={{ paddingBottom: 100 }}>
      {me && String(me.id) === String(id) && <div className="note safe" style={{ margin: "14px 12px 0" }}><Ic n="eye" s={18} /><span>Ovako kupci vide tvoj profil.</span></div>}
      {act.length > 0 && <><div className="sec">Aktivni oglasi</div><div className="cards">{act.map(a => <Card key={a.id} a={a} />)}</div></>}
      {sold.length > 0 && <><div className="sec">Prodano</div><div className="cards">{sold.map(a => <Card key={a.id} a={a} />)}</div></>}
      {reviews}
    </div></>;
}
