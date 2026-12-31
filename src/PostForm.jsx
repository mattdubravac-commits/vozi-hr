import { useState, useEffect, useRef } from "react";
import { Vehicle } from "./vehicles.jsx";
import { Ic } from "./icons.jsx";
import { openLayer, closeLayer } from "./nav.js";
import { CATS, BODY, BN, FUELS, GEARS, TOP_MAKES, OTHER_MAKES, MODELS, MONTHS, eur, resize, COLORS, EQUIP, KS, adQuality, DRIVES, WAR, fold, matches } from "./data.js";

const STEPS = ["Osnovni podaci", "Detalji vozila", "Više informacija"];
const CITIES = ["Bjelovar", "Čakovec", "Đakovo", "Dubrovnik", "Gospić", "Kaštela", "Karlovac", "Knin", "Koprivnica", "Križevci", "Krk", "Kutina", "Makarska", "Metković", "Nova Gradiška", "Opatija", "Osijek", "Poreč", "Požega", "Pula", "Rijeka", "Rovinj", "Samobor", "Šibenik", "Sinj", "Sisak", "Slavonski Brod", "Solin", "Split", "Trogir", "Umag", "Varaždin", "Velika Gorica", "Vinkovci", "Virovitica", "Vodice", "Vukovar", "Zadar", "Zagreb", "Zaprešić"];
const TOP_CITIES = ["Zagreb", "Split", "Rijeka", "Osijek", "Zadar", "Pula"];
const TIPS = ["Servisna knjiga", "Prvi vlasnik", "Garažiran", "Nije udaran", "Registriran do ", "Zamjena moguća", "Uvoz", "Hrvatsko vozilo"];
const MAXD = 2000;
const MAXPH = 10; // najviše fotografija po oglasu
const NOW = new Date().getFullYear();
const YEARS = Array.from({ length: NOW + 2 - 1930 }, (_, i) => NOW + 1 - i);
const digits = v => String(v).replace(/\D/g, "").slice(0, 9);
const fmt = v => (v === "" ? "" : Number(v).toLocaleString("hr-HR"));

const CSS = `
.pf-q{background:#fff;border-radius:16px;padding:14px 14px 8px;margin-top:14px}.pf-qh{display:flex;gap:12px;align-items:center}.pf-qh b{display:block;font-size:var(--fs-md)}.pf-qh small{display:block;font-size:var(--fs-sm);color:var(--mut)}
.pf-q .qsc{flex:none;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:var(--fs-sm);background:#fff3d6;color:#8a5a00}.pf-q .qsc.lo{background:#fde2e2;color:#a3242b}.pf-q .qsc.hi{background:#e3f7e8;color:#17703a}
.pf-qbar{height:6px;border-radius:3px;background:#edf0f5;margin:12px 0 6px;overflow:hidden}.pf-qbar i{display:block;height:100%;background:#f0a500;border-radius:3px;transition:width .3s}.pf-qbar i.lo{background:#e5484d}.pf-qbar i.hi{background:#22a559}
.pf-q>button{display:flex;gap:8px;align-items:flex-start;width:100%;border:0;border-top:1px solid #eef0f5;background:none;padding:10px 2px;font:inherit;font-size:var(--fs-sm);text-align:left;color:var(--brand);cursor:pointer;line-height:1.35}.pf-q>button svg{flex:none;margin-top:1px}
html.dark .pf-q{background:var(--dk-surface)}html.dark .pf-qbar{background:#2a2f40}html.dark .pf-q>button{border-color:#2a2f40;color:#8fa8ff}html.dark .pf-q .qsc{background:#3a2f12;color:#ffd77a}html.dark .pf-q .qsc.lo{background:#3d1f24;color:#ff9aa2}html.dark .pf-q .qsc.hi{background:#173322;color:#7be0a0}
.pf-top{position:sticky;top:0;z-index:40;background:#fff;box-shadow:0 1px 0 var(--line)}
.pf-tb{display:flex;align-items:center;gap:14px;padding:14px 16px 6px;font-weight:700;font-size:var(--fs-lg);color:var(--text)}.pf-tb button{border:0;background:none;padding:4px;display:flex;color:var(--text);cursor:pointer}
.pf-st{display:flex;padding:10px 18px 14px}.pf-st>div{flex:1;display:flex;flex-direction:column;align-items:center;position:relative}
.pf-st .ln{position:absolute;top:14px;left:calc(50% + 18px);right:calc(-50% + 18px);height:3px;border-radius:2px;background:#e3e6ef;overflow:hidden}.pf-st .ln i{display:block;height:100%;background:var(--brand);transition:width .35s}
.pf-st .dot{width:30px;height:30px;border-radius:50%;border:2.5px solid #c9cfdd;background:#fff;display:flex;align-items:center;justify-content:center;color:#fff;transition:all .25s;z-index:1}
.pf-st .cur .dot{border-color:var(--brand);background:#dfe6ff}.pf-st .done .dot{border-color:var(--brand);background:var(--brand)}
.pf-st small{font-size:var(--fs-xs);margin-top:6px;color:#7a8199;font-weight:600;text-align:center}.pf-st .cur small,.pf-st .done small{color:var(--text)}
.pf{padding:18px 16px 112px}
.pf-f{margin-bottom:18px}.pf-l{display:flex;justify-content:space-between;font-size:var(--fs-sm);font-weight:700;color:var(--text);margin:0 2px 8px}.pf-l em{font-style:normal;font-weight:500;color:#9aa0b5;font-size:var(--fs-xs)}
.pf-in,.pf-sel{width:100%;min-height:54px;padding:14px 16px;border-radius:14px;border:1.5px solid #d5dae6;font:inherit;font-size:var(--fs-md);background:#fff;outline:none;color:var(--text);transition:border-color .15s,box-shadow .15s,background .15s}
.pf-in:focus{border-color:var(--brand);box-shadow:0 0 0 4px rgba(41,82,227,.12)}.pf-in.bad{border-color:#d6203a}
.pf-sel{display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left}.pf-sel span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-sel .pl{color:var(--mut)}.pf-sel svg{color:var(--text);flex:none}
.pf-sel:disabled,.pf-in:disabled{background:#e9ecf2;border-color:#e0e4ee;cursor:not-allowed}.pf-sel:disabled .pl,.pf-sel:disabled svg,.pf-in:disabled::placeholder{color:#a6acbd}
.pf-u{position:relative}.pf-u>span{position:absolute;right:16px;top:50%;transform:translateY(-50%);color:#7a8199;font-weight:600;pointer-events:none}.pf-u .pf-in{padding-right:50px}
.pf-e{color:#d6203a;font-size:var(--fs-xs);margin:6px 2px 0;font-weight:600}
.pf-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:2px dashed #b9c4ea;background:#f5f7ff;border-radius:16px;padding:24px 16px;cursor:pointer;color:var(--brand);text-align:center;margin-bottom:12px}.pf-drop i{width:52px;height:52px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(41,82,227,.15)}.pf-drop b{font-size:var(--fs-md)}.pf-drop small{color:#7a8199;font-size:var(--fs-xs)}
.pf-h{font-size:var(--fs-xs);color:var(--mut);margin-top:6px}
.pf-ph{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.pf-ph div{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#e8ecf7}.pf-ph div:first-child{grid-column:span 2;grid-row:span 2}.pf-ph img{width:100%;height:100%;object-fit:cover;display:block}
.pf-ph .rm{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(14,20,56,.7);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.pf-ph .hd2{position:absolute;top:6px;left:6px;width:30px;height:30px;border-radius:9px;border:0;background:rgba(14,20,56,.7);color:#fff;font-size:var(--fs-lg);line-height:1;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.pf-ph.dragging .hd2{cursor:grabbing}.pf-ph div.drg{outline:3px solid var(--brand);outline-offset:2px;opacity:.85;transform:scale(.97)}.pf-ph div{transition:transform .12s}
.pf-ph .cv{position:absolute;left:6px;bottom:6px;border:0;border-radius:8px;padding:5px 8px;font:inherit;font-size:var(--fs-xs);font-weight:700;display:flex;align-items:center;gap:4px;cursor:pointer;background:rgba(255,255,255,.92);color:#2b3050}.pf-ph .cv.on{background:var(--lime);color:var(--ink)}
.pf-ta{min-height:130px;resize:vertical;line-height:1.5}
.pf-tgs{display:flex;flex-wrap:wrap;gap:7px}.pf-tg{display:inline-flex;align-items:center;gap:5px;border:1.5px solid #e1e5ef;background:#fff;color:#2b3142;border-radius:20px;padding:8px 12px;font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer}.pf-tg.on{background:var(--brand);border-color:var(--brand);color:#fff}
.pf-eq{margin-bottom:12px}.pf-eq small{display:block;font-size:var(--fs-xs);font-weight:700;color:var(--mut);margin:2px 0 7px}
.pf-2{display:block}.pf-seg{display:flex;gap:6px}.pf-seg button{flex:1;border:1.5px solid #e1e5ef;background:#fff;border-radius:12px;padding:11px 0;font:inherit;font-weight:700;cursor:pointer;color:#2b3142}.pf-seg{flex-wrap:wrap}.pf-seg button{min-width:50px;padding:11px 4px!important;white-space:nowrap}.pf-seg button.on{background:var(--brand);border-color:var(--brand);color:#fff}
html.dark .pf-tg,html.dark .pf-seg button{background:var(--dk-surface);border-color:#2c3040;color:#e6e8f0}html.dark .pf-tg.on,html.dark .pf-seg button.on{background:var(--lime);border-color:var(--lime);color:var(--ink)}
.pf-tips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pf-tips button{border:0;background:#eef1ff;color:var(--brand);border-radius:20px;padding:7px 11px;font:inherit;font-size:var(--fs-xs);font-weight:600;cursor:pointer}
.pf-sum{background:#fff;border-radius:16px;padding:4px 16px;margin-top:14px}.pf-sum>div{display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #f0f2f7;gap:12px}.pf-sum>div:last-child{border:0}.pf-sum small{display:block;color:var(--mut);font-size:var(--fs-xs)}.pf-sum b{font-size:var(--fs-sm)}.pf-sum button{border:0;background:none;color:var(--brand);font:inherit;font-weight:700;font-size:var(--fs-sm);cursor:pointer;flex:none}
.pf-h2{font-size:var(--fs-xl);margin:2px 2px 4px;letter-spacing:-.3px}.pf-sub{color:#7a8199;font-size:var(--fs-sm);margin:0 2px 14px}
.pf-act{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:rgba(242,244,247,.95);backdrop-filter:blur(8px);padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px));z-index:50}
.pf-act button{width:100%;border:0;border-radius:14px;padding:17px;font:inherit;font-weight:700;font-size:var(--fs-md);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(135deg,var(--brand-2),var(--brand));color:#fff;transition:background .2s,color .2s}
.pf-act button:disabled{background:#dfe2ea;color:#9aa0b5;cursor:not-allowed}.pf-act button.pub{background:var(--lime);color:var(--ink)}
.pk{position:fixed;inset:0;z-index:100;background:#fff;display:flex;flex-direction:column;max-width:480px;margin:0 auto;animation:pkin .22s ease-out}@keyframes pkin{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.pk-h{display:flex;align-items:center;gap:14px;padding:16px;font-weight:700;font-size:var(--fs-lg)}.pk-h button{border:0;background:none;padding:4px;display:flex;cursor:pointer;color:var(--text)}
.pk-s{padding:0 16px 8px;position:relative;color:var(--mut)}.pk-s svg{position:absolute;left:30px;top:15px}.pk-s input{width:100%;padding:13px 14px 13px 42px;border-radius:12px;border:1.5px solid #e0e4ee;background:#f5f6fa;font:inherit;font-size:var(--fs-md);outline:none}.pk-s input:focus{border-color:var(--brand);background:#fff}
.pk-l{flex:1;overflow-y:auto;padding:0 16px 30px;-webkit-overflow-scrolling:touch}
.pk-sec{color:#7a8199;font-size:var(--fs-sm);font-weight:600;padding:18px 4px 10px;border-bottom:1px solid #eceef4}
.pk-r{display:flex;align-items:center;gap:16px;width:100%;border:0;border-bottom:1px solid #eceef4;background:none;font:inherit;font-size:var(--fs-md);color:var(--text);padding:14px 4px;cursor:pointer;text-align:left}.pk-r:active{background:#f5f7ff}
.pk-ic{width:56px;height:40px;flex:none;display:flex;align-items:center;justify-content:center}.pk-ic .veh{width:56px}
.pk-rd{width:24px;height:24px;border-radius:50%;border:2px solid #b3b9c9;flex:none;display:flex;align-items:center;justify-content:center}.pk-r.on .pk-rd{border-color:var(--brand)}.pk-r.on .pk-rd:after{content:"";width:12px;height:12px;border-radius:50%;background:var(--brand)}.pk-r.on{font-weight:700}
.pk-cu{display:flex;gap:8px;padding:16px 0}.pk-cu input{flex:1;padding:13px 14px;border-radius:12px;border:1.5px solid #d5dae6;font:inherit;font-size:var(--fs-md);outline:none}.pk-cu input:focus{border-color:var(--brand)}.pk-cu button{border:0;border-radius:12px;background:var(--brand);color:#fff;font:inherit;font-weight:700;padding:0 18px;cursor:pointer}.pk-cu button:disabled{background:#dfe2ea;color:#9aa0b5}
.pk-no{color:var(--mut);padding:20px 4px;font-size:var(--fs-sm)}.pkb{display:none}
@media (min-width:900px){
.pf-wrap{max-width:720px;margin:0 auto}.pf-top{border-radius:0 0 20px 20px}.pf{padding:26px 24px 120px}.pf-act{max-width:720px;padding-left:24px;padding-right:24px}
.pkb{display:block;position:fixed;inset:0;z-index:99;background:rgba(10,12,20,.55);backdrop-filter:blur(3px);animation:pkf .2s}@keyframes pkf{from{opacity:0}}
.pk{inset:6vh auto 6vh 50%;transform:translateX(-50%);width:520px;max-width:520px;margin:0;border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden;animation:pkd .22s ease-out}@keyframes pkd{from{opacity:0;margin-top:20px}}
.pk-r:hover{background:#f5f7ff}
}
`;

// Popis preko cijelog ekrana (marka, model, godina…)
const Picker = ({ title, sections, value, onPick, onClose, search, custom }) => {
  const [q, setQ] = useState("");
  const [cv, setCv] = useState("");
  useEffect(() => {
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    const k = e => e.key === "Escape" && onClose(); window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = o; window.removeEventListener("keydown", k); };
  }, []); // eslint-disable-line
  const t = fold(q.trim());
  const secs = sections.map(s => ({ ...s, items: s.items.filter(i => !t || matches(i.label, q)) })).filter(s => s.items.length);
  const done = v => { onPick(v); onClose(); };
  return (<><div className="pkb" onClick={onClose} /><div className="pk" role="dialog" aria-label={title}>
    <div className="pk-h"><button aria-label="Zatvori" onClick={onClose}><Ic n="x" s={26} /></button>{title}</div>
    {search && <div className="pk-s"><Ic n="search" s={18} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Pretraži…" /></div>}
    <div className="pk-l">
      {secs.map((s, i) => <div key={i}>{s.title && <div className="pk-sec">{s.title}</div>}
        {s.items.map(it => <button key={it.v} className={"pk-r" + (String(value) === String(it.v) ? " on" : "")} onClick={() => done(it.v)}>
          {it.icon !== undefined && <span className="pk-ic">{it.icon}</span>}<span className="pk-rd" />{it.label}</button>)}</div>)}
      {!secs.length && <div className="pk-no">Nema rezultata za „{q}“.</div>}
      {custom && <><div className="pk-sec">{custom}</div><div className="pk-cu"><input value={cv} onChange={e => setCv(e.target.value)} placeholder="Upiši ručno" onKeyDown={e => e.key === "Enter" && cv.trim() && done(cv.trim())} /><button disabled={!cv.trim()} onClick={() => done(cv.trim())}>U redu</button></div></>}
    </div>
  </div></>);
};

const Sel = ({ value, ph, disabled, onOpen }) => (
  <button type="button" className="pf-sel" disabled={disabled} onClick={onOpen}><span className={value ? "" : "pl"}>{value || ph}</span><Ic n="down" s={22} w={2.4} /></button>
);
const Field = ({ label, opt, err, children }) => (
  <div className="pf-f"><div className="pf-l">{label}{opt && <em>nije obavezno</em>}</div>{children}{err && <div className="pf-e">{err}</div>}</div>
);

// Dodatni podaci (snaga, boja…) spremaju se u ads.details
const D0 = (d = {}) => ({ kw: d.kw ? String(d.kw) : "", color: d.color || "", doors: d.doors ? String(d.doors) : "", owners: d.owners ? String(d.owners) : "", reg: d.reg || "", vin: d.vin || "", service: !!d.service, garage: !!d.garage, noacc: !!d.noacc, cond: d.cond || "", drive: d.drive || "", cc: d.cc ? String(d.cc) : "", seats: d.seats ? String(d.seats) : "", war: d.war ? String(d.war) : "", dmg: !!d.dmg });
const Tg = ({ on, onClick, children }) => <button type="button" className={"pf-tg" + (on ? " on" : "")} onClick={onClick}>{on && <Ic n="check" s={14} w={3} />}{children}</button>;
export default function PostForm({ me, onBack, onPublish, initial, copy }) {
  const ed = !!initial && !copy; // uređivanje postojećeg oglasa (kopija se objavljuje kao novi oglas)
  const [step, setStep] = useState(0); // 0–2 koraci, 3 pregled
  const [f, setF] = useState(() => initial
    ? { ...D0(initial.details), equip: initial.equip || [], cat: initial.cat, make: initial.make || "", model: initial.model || "", year: initial.year || "", month: initial.regMonth || "", km: initial.km ? String(initial.km) : "", body: initial.body || "", fuel: initial.fuel || "", gear: initial.gear || "", version: "", price: initial.price ? String(initial.price) : "", city: initial.city || "", phone: initial.phone || me?.phone || "", desc: initial.desc || "" }
    : { ...D0(), equip: [], cat: 1, make: "", model: "", year: "", month: "", km: "", body: "", fuel: "", gear: "", version: "", price: "", city: "", phone: me?.phone || "", desc: "" });
  const [ph, setPh] = useState(() => initial?.photos || []);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [pk, setPk] = useState(null);
  const seg = (k, opts) => <div className="pf-seg">{opts.map(([v, t]) => <button type="button" key={v} className={f[k] === v ? "on" : ""} onClick={() => set(k, f[k] === v ? "" : v)}>{t}</button>)}</div>;
  const set = (k, v) => { setF(o => ({ ...o, [k]: v })); if (err[k]) setErr(e => ({ ...e, [k]: undefined })); };
  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  const cat = CATS.find(c => c[0] === +f.cat);
  const need = [["make", "model", "year"], ["fuel", "gear"], ["price", "city", "phone"]];
  const filled = s => need[s].filter(k => String(f[k]).trim()).length / need[s].length;
  const ok = s => filled(s) === 1;

  const next = () => {
    if (step === 1 && f.vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(f.vin)) { setErr({ vin: "Broj šasije ima točno 17 znakova (slova i brojke, bez I, O i Q)." }); return; }
    if (step === 2) {
      const e = {}; if (!/^[+\d\s/()-]{6,}$/.test(f.phone)) e.phone = "Unesi ispravan broj telefona.";
      setErr(e); if (e.phone) return;
    }
    setStep(step + 1); openLayer(() => setStep(s => s - 1)); // tipka natrag = prethodni korak
  };
  const back = () => { if (!step) return onBack(); setStep(step - 1); closeLayer(); };
  const toStep = s => { closeLayer(step - s); setStep(s); };
  const openPk = o => { setPk(o); openLayer(() => setPk(null)); }; // tipka natrag zatvara popis

  const pick = async e => {
    setBusy(true); const out = [];
    for (const x of [...e.target.files].slice(0, MAXPH - ph.length)) { const d = await resize(x); if (d) out.push(d); }
    setPh(p => [...p, ...out]); setBusy(false); e.target.value = "";
  };
  const cover = i => setPh(p => [p[i], ...p.filter((_, j) => j !== i)]);
  // Preslagivanje fotografija povlačenjem ručke (radi i prstom i mišem)
  const dragI = useRef(null); const [drag, setDrag] = useState(null);
  const dDown = (i, e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); dragI.current = i; setDrag(i); };
  const dMove = e => { const i = dragI.current; if (i === null) return; const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-pi]"); if (!el) return; const j = +el.dataset.pi; if (j === i) return; setPh(p => { const a = [...p]; const [x] = a.splice(i, 1); a.splice(j, 0, x); return a; }); dragI.current = j; setDrag(j); };
  const dUp = () => { dragI.current = null; setDrag(null); };
  const move = (i, d) => setPh(p => { const j = i + d; if (j < 0 || j >= p.length) return p; const a = [...p]; [a[i], a[j]] = [a[j], a[i]]; return a; });
  const tip = t => set("desc", (f.desc && !/\s$/.test(f.desc) ? f.desc + (/[.!?]$/.test(f.desc) ? " " : ", ") : f.desc) + t);

  const model = [f.model, f.version.trim()].filter(Boolean).join(" ");
  const publish = async () => {
    setBusy(true);
    const details = Object.fromEntries(Object.entries({ kw: +f.kw || 0, color: f.color, doors: +f.cat === 1 ? +f.doors || 0 : 0, owners: +f.owners || 0, reg: f.reg.trim(), vin: f.vin, service: f.service, garage: f.garage, noacc: f.noacc, cond: f.cond, drive: +f.cat === 4 ? "" : f.drive, cc: +f.cat === 4 || f.fuel === "Električni" ? 0 : +f.cc || 0, seats: +f.cat === 4 ? 0 : +f.seats || 0, war: +f.war || 0, dmg: f.dmg }).filter(([, v]) => v));
    try { await onPublish({ ...f, details, equip: f.equip, cat: +f.cat, body: +f.cat === 1 ? f.body : "", year: +f.year, month: +f.month || 0, km: +f.km || 0, price: +f.price, make: f.make.trim(), model: model.trim(), city: f.city.trim(), desc: f.desc.trim() }, ph); }
    finally { setBusy(false); }
  };

  // Otvaranje popisa
  const open = {
    cat: () => openPk({ title: "Kategorija", value: f.cat, sections: [{ items: CATS.map(c => ({ v: c[0], label: c[2], icon: <Vehicle k={c[3]} /> })) }],
      onPick: v => { if (+v !== +f.cat) setF(o => ({ ...o, cat: +v, make: "", model: "", body: "" })); } }),
    make: () => {
      const all = [...new Set([...(TOP_MAKES[f.cat] || []), ...(OTHER_MAKES[f.cat] || [])])].sort((x, y) => x.localeCompare(y, "hr"));
      openPk({ title: "Marka", value: f.make, search: true, custom: "Marka nije na popisu?", sections: all.length ? [{ items: all.map(m => ({ v: m, label: m })) }] : [],
        onPick: v => { if (v !== f.make) setF(o => ({ ...o, make: v, model: "" })); setErr({}); } });
    },
    model: () => openPk({ title: "Model", value: f.model, search: (MODELS[f.make] || []).length > 10, custom: (MODELS[f.make] || []).length ? "Model nije na popisu?" : "Upiši model", sections: (MODELS[f.make] || []).length ? [{ items: MODELS[f.make].map(m => ({ v: m, label: m })) }] : [], onPick: v => set("model", v) }),
    year: () => openPk({ title: "Godina prve registracije", value: f.year, sections: [{ items: YEARS.map(y => ({ v: y, label: String(y) })) }], onPick: v => set("year", v) }),
    month: () => openPk({ title: "Mjesec prve registracije", value: f.month, sections: [{ items: MONTHS.map((m, i) => ({ v: i + 1, label: m })) }], onPick: v => set("month", v) }),
    body: () => openPk({ title: "Vrsta karoserije", value: f.body, sections: [{ items: BODY.map(([k, l]) => ({ v: k, label: l, icon: <Vehicle k={k} /> })) }], onPick: v => set("body", v) }),
    fuel: () => openPk({ title: "Gorivo", value: f.fuel, sections: [{ items: FUELS.map(x => ({ v: x, label: x })) }], onPick: v => set("fuel", v) }),
    gear: () => openPk({ title: "Mjenjač", value: f.gear, sections: [{ items: GEARS.map(x => ({ v: x, label: x })) }], onPick: v => set("gear", v) }),
    color: () => openPk({ title: "Boja", value: f.color, sections: [{ items: COLORS.map(c => ({ v: c, label: c })) }], onPick: v => set("color", v) }),
    city: () => openPk({ title: "Grad", value: f.city, search: true, custom: "Grad nije na popisu?", sections: [{ title: "Najčešći", items: TOP_CITIES.map(c => ({ v: c, label: c })) }, { title: "Svi gradovi", items: CITIES.filter(c => !TOP_CITIES.includes(c)).map(c => ({ v: c, label: c })) }], onPick: v => set("city", v) }),
  };

  const title = step < 3 ? (ed && step === 0 ? "Uredi oglas" : STEPS[step]) : "Pregled oglasa";
  return (<div className="pf-wrap"><style>{CSS}</style>
    <div className="pf-top">
      <div className="pf-tb"><button aria-label="Natrag" onClick={back}><Ic n="back" s={26} /></button>{title}</div>
      <div className="pf-st">{STEPS.map((s, i) => {
        const st = i < step ? "done" : i === step ? "cur" : "";
        return <div key={s} className={st}>
          {i < STEPS.length - 1 && <div className="ln"><i style={{ width: (i < step ? 100 : i === step ? filled(i) * 100 : 0) + "%" }} /></div>}
          <span className="dot">{(i < step || (i === step && ok(i))) && <Ic n="check" s={16} w={3} />}</span><small>{s}</small></div>;
      })}</div>
    </div>

    <div className="pf">
      {step === 0 && <>
        <Field label="Kategorija"><Sel value={cat[2]} onOpen={open.cat} /></Field>
        <Field label="Marka"><Sel value={f.make} ph="Odaberi marku" onOpen={open.make} /></Field>
        <Field label="Model"><Sel value={f.model} ph="Odaberi model" disabled={!f.make} onOpen={open.model} /></Field>
        <Field label="Godina prve registracije"><Sel value={f.year} ph="Godina" disabled={!f.model} onOpen={open.year} /></Field>
        <Field label="Mjesec prve registracije" opt><Sel value={f.month ? MONTHS[f.month - 1] : ""} ph="Mjesec" disabled={!f.year} onOpen={open.month} /></Field>
        <Field label="Kilometraža" opt><div className="pf-u"><input className="pf-in" inputMode="numeric" disabled={!f.year} value={fmt(f.km)} onChange={e => set("km", digits(e.target.value))} placeholder="npr. 78.000" /><span>km</span></div></Field>
      </>}

      {step === 1 && <>
        <Field label="Stanje vozila">{seg("cond", [["", "Rabljeno"], ["novo", "Novo"]])}</Field>
        {+f.cat === 1 && <Field label="Vrsta karoserije" opt><Sel value={BN[f.body] || ""} ph="Odaberi karoseriju" onOpen={open.body} /></Field>}
        <Field label="Gorivo"><Sel value={f.fuel} ph="Odaberi gorivo" onOpen={open.fuel} /></Field>
        <Field label="Mjenjač"><Sel value={f.gear} ph="Odaberi mjenjač" disabled={!f.fuel} onOpen={open.gear} /></Field>
        <Field label="Motor / izvedba" opt><input className="pf-in" value={f.version} onChange={e => set("version", e.target.value)} placeholder="npr. 1.6 TDI Highline" /></Field>
        {+f.cat !== 4 && <>
          <Field label="Snaga motora" opt><div className="pf-u"><input className="pf-in" inputMode="numeric" value={f.kw} onChange={e => set("kw", digits(e.target.value).slice(0, 4))} placeholder="npr. 110" /><span>kW{+f.kw > 0 ? ` · ${KS(+f.kw)} KS` : ""}</span></div></Field>
          {f.fuel !== "Električni" && <Field label="Obujam motora" opt><div className="pf-u"><input className="pf-in" inputMode="numeric" value={f.cc} onChange={e => set("cc", digits(e.target.value).slice(0, 5))} placeholder="npr. 1968" /><span>cm³</span></div></Field>}
          <Field label="Pogon" opt>{seg("drive", DRIVES.map(x => [x, x]))}</Field>
          <Field label="Boja" opt><Sel value={f.color} ph="Odaberi boju" onOpen={open.color} /></Field>
          <div className="pf-2">
            {+f.cat === 1 && <Field label="Broj vrata" opt><div className="pf-seg">{["2", "3", "4", "5"].map(x => <button type="button" key={x} className={f.doors === x ? "on" : ""} onClick={() => set("doors", f.doors === x ? "" : x)}>{x}</button>)}</div></Field>}
            <Field label="Broj sjedala" opt>{seg("seats", ["2", "4", "5", "7", "9"].map(x => [x, x === "9" ? "8+" : x]))}</Field>
            <Field label="Broj vlasnika" opt><div className="pf-seg">{["1", "2", "3", "4"].map(x => <button type="button" key={x} className={f.owners === x ? "on" : ""} onClick={() => set("owners", f.owners === x ? "" : x)}>{x === "4" ? "4+" : x}</button>)}</div></Field>
          </div>
          <Field label="Broj šasije (VIN)" opt err={err.vin}><input className="pf-in" value={f.vin} maxLength={17} autoCapitalize="characters" autoCorrect="off" spellCheck={false} onChange={e => set("vin", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17))} placeholder="17 znakova, npr. WVWZZZ1KZAW000000" style={{ fontFamily: "ui-monospace,Menlo,monospace", letterSpacing: ".5px" }} /><div className="pf-h">{f.vin.length}/17 · Oglasi s VIN-om dobivaju oznaku „VIN upisan” i kupcima ulijevaju više povjerenja.</div></Field>
          <Field label="Registriran do" opt><input className="pf-in" value={f.reg} maxLength={7} inputMode="numeric" onChange={e => { let v = e.target.value.replace(/[^\d]/g, "").slice(0, 6); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); set("reg", v); }} placeholder="MM/GGGG, npr. 08/2027" /></Field>
          <Field label="Stanje" opt><div className="pf-tgs"><Tg on={f.service} onClick={() => set("service", !f.service)}>Servisna knjiga</Tg><Tg on={f.garage} onClick={() => set("garage", !f.garage)}>Garažiran</Tg><Tg on={f.noacc} onClick={() => set("noacc", !f.noacc)}>Nije udaren</Tg><Tg on={f.dmg} onClick={() => set("dmg", !f.dmg)}>Oštećen / u kvaru</Tg></div></Field>
          <Field label="Garancija" opt>{seg("war", WAR.map(([m, t]) => [m ? String(m) : "", t]))}</Field>
          <Field label={`Oprema${f.equip.length ? ` (${f.equip.length})` : ""}`} opt>{EQUIP.map(([g, items]) => <div key={g} className="pf-eq"><small>{g}</small><div className="pf-tgs">{items.map(x => <Tg key={x} on={f.equip.includes(x)} onClick={() => set("equip", f.equip.includes(x) ? f.equip.filter(y => y !== x) : [...f.equip, x])}>{x}</Tg>)}</div></div>)}</Field>
        </>}
      </>}

      {step === 2 && <>
        <Field label={`Fotografije (${ph.length}/${MAXPH})`} opt>
          {ph.length < MAXPH && <label className="pf-drop"><i><Ic n="camera" s={26} /></i><b>{busy ? "Učitavam…" : ph.length ? "Dodaj još fotografija" : "Dodaj fotografije"}</b><small>Prva je naslovna · povuci <b style={{ display: "inline" }}>⠿</b> za promjenu redoslijeda</small><input type="file" accept="image/*" multiple hidden onChange={pick} /></label>}
          {ph.length > 0 && <div className={"pf-ph" + (drag !== null ? " dragging" : "")}>{ph.map((p, i) => <div key={p.slice(-60)} data-pi={i} className={drag === i ? "drg" : ""}><img src={p} alt={"Fotografija " + (i + 1)} draggable={false} />
            {ph.length > 1 && <button className="hd2" aria-label={"Premjesti fotografiju " + (i + 1)} onPointerDown={e => dDown(i, e)} onPointerMove={dMove} onPointerUp={dUp} onPointerCancel={dUp} onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(i, -1); } if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(i, 1); } }}>⠿</button>}
            <button className="rm" aria-label="Ukloni" onClick={() => setPh(ph.filter((_, j) => j !== i))}><Ic n="x" s={14} w={2.6} /></button>
            <button className={"cv" + (i === 0 ? " on" : "")} onClick={() => cover(i)}><Ic n="star" s={12} fill={i === 0 ? "currentColor" : "none"} />{i === 0 ? "Naslovna" : "Postavi"}</button></div>)}</div>}
        </Field>
        <Field label="Cijena"><div className="pf-u"><input className="pf-in" inputMode="numeric" value={fmt(f.price)} onChange={e => set("price", digits(e.target.value))} placeholder="npr. 12.500" /><span>€</span></div></Field>
        <Field label="Grad"><Sel value={f.city} ph="Odaberi grad" onOpen={open.city} /></Field>
        <Field label="Telefon" err={err.phone}><input className={"pf-in" + (err.phone ? " bad" : "")} type="tel" inputMode="tel" value={f.phone} onChange={e => set("phone", e.target.value)} placeholder="+385 9x xxx xxxx" /></Field>
        <Field label="Opis" opt>
          <textarea className="pf-in pf-ta" maxLength={MAXD} value={f.desc} onChange={e => set("desc", e.target.value)} placeholder="Opiši stanje vozila, servisnu povijest, opremu…" />
          <div className="pf-l" style={{ margin: "6px 2px 0", fontWeight: 500, fontSize: 12.5, color: f.desc.length > MAXD * .9 ? "#d6203a" : "#9aa0b5" }}><span>Dodirni za brzi unos:</span><span>{f.desc.length}/{MAXD}</span></div>
          <div className="pf-tips">{TIPS.map(t => <button key={t} type="button" onClick={() => tip(t)}>+ {t.trim()}</button>)}</div>
        </Field>
      </>}

      {step === 3 && <>
        <p className="pf-sub">{ed ? "Provjeri promjene prije spremanja." : "Ovako će tvoj oglas izgledati kupcima."}</p>
        <div className="card" style={{ margin: 0, cursor: "default" }}>
          <div className="ph">{ph[0] ? <img src={ph[0]} alt="" /> : <div className="vph"><Vehicle k={+f.cat === 1 && BN[f.body] ? f.body : cat[3]} /></div>}<div className="price">{eur(f.price || 0)}</div><div className="new">NOVO</div></div>
          <div className="cb"><div className="ct">{f.make} {model}</div>
            <div className="tags"><span><Ic n="cal" s={14} />{f.month ? String(f.month).padStart(2, "0") + "/" : ""}{f.year}</span><span><Ic n="gauge" s={14} />{fmt(f.km || 0)} km</span><span><Ic n="fuel" s={14} />{f.fuel}</span><span><Ic n="gear" s={14} />{f.gear}</span></div>
            <div className="foot"><span><Ic n="pin" s={14} />{f.city}</span><span><Ic n="camera" s={14} />{ph.length} foto</span></div></div>
        </div>
        {(q => <div className="pf-q"><div className="pf-qh"><span className={"qsc" + (q.score >= 80 ? " hi" : q.score < 50 ? " lo" : "")}>{q.score}%</span><span><b>{q.score >= 80 ? "Odličan oglas!" : q.score >= 50 ? "Dobar oglas – može i bolje" : "Oglas bi mogao proći nezapaženo"}</b><small>{q.tips.length ? "Potpuniji oglasi dobivaju više poziva i poruka." : "Kupci će imati sve informacije koje trebaju."}</small></span></div>
          <div className="pf-qbar"><i style={{ width: q.score + "%" }} className={q.score >= 80 ? "hi" : q.score < 50 ? "lo" : ""} /></div>
          {q.tips.slice(0, 4).map(t => <button key={t.t} onClick={() => toStep(t.step)}><Ic n="plus" s={15} w={2.6} /><span>{t.t}</span></button>)}</div>)(adQuality({ cat: f.cat, photos: ph.length, km: f.km, desc: f.desc, vin: f.vin, kw: f.kw, color: f.color, equip: f.equip.length, body: f.body, stanje: f.service || f.garage || f.noacc }))}
        <div className="pf-sum">
          {[[0, "Osnovni podaci", `${cat[2]} · ${f.make} ${f.model} · ${f.year}`], [1, "Detalji vozila", [BN[f.body], f.fuel, f.gear, f.version.trim(), +f.kw ? `${f.kw} kW` : "", f.color, f.equip.length ? `oprema: ${f.equip.length}` : ""].filter(Boolean).join(" · ")], [2, "Fotografije", ph.length ? `${ph.length} fotografij${ph.length === 1 ? "a" : ph.length < 5 ? "e" : "a"}` : "Bez fotografija"], [2, "Kontakt", `${f.city} · ${f.phone}`], [2, "Opis", f.desc.trim() ? f.desc.trim().slice(0, 60) + (f.desc.trim().length > 60 ? "…" : "") : "Bez opisa"]].map(([s, l, v], i) =>
            <div key={i}><span><small>{l}</small><b>{v}</b></span><button onClick={() => toStep(s)}>Uredi</button></div>)}
        </div>
      </>}
    </div>

    <div className="pf-act">
      {step < 3 ? <button onClick={next} disabled={!ok(step)}>{step === 2 ? "Pregledaj oglas" : "Dalje"}</button>
        : <button className="pub" onClick={publish} disabled={busy}>{busy ? (ed ? "Spremam…" : "Objavljujem…") : <><Ic n="check" s={18} w={2.6} />{ed ? "Spremi promjene" : "Objavi oglas"}</>}</button>}
    </div>

    {pk && <Picker {...pk} onClose={() => { setPk(null); closeLayer(); }} />}
  </div>);
}
