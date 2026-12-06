import { useState, useRef, useEffect } from "react";
import { Vehicle } from "./vehicles.jsx";
import { Ic } from "./icons.jsx";
import { CATS, BODY, BN, FUELS, GEARS, MAKES, eur, resize } from "./data.js";

const STEPS = ["Vozilo", "Detalji", "Fotografije", "Cijena i kontakt", "Pregled"];
const CITIES = ["Zagreb", "Split", "Rijeka", "Osijek", "Zadar", "Pula", "Slavonski Brod", "Karlovac", "Varaždin", "Šibenik", "Sisak", "Velika Gorica", "Vinkovci", "Vukovar", "Dubrovnik", "Bjelovar", "Koprivnica", "Požega", "Đakovo", "Čakovec", "Samobor", "Zaprešić", "Kutina", "Virovitica", "Makarska", "Sinj", "Gospić", "Poreč", "Rovinj", "Umag", "Opatija", "Krk", "Trogir", "Kaštela", "Solin", "Metković", "Knin", "Vodice", "Nova Gradiška", "Križevci"];
const TIPS = ["Servisna knjiga", "Prvi vlasnik", "Garažiran", "Nije udaran", "Registriran do ", "Zamjena moguća", "Uvoz", "Hrvatsko vozilo"];
const MAXD = 2000;
const YEARS = Array.from({ length: new Date().getFullYear() + 2 - 1930 }, (_, i) => new Date().getFullYear() + 1 - i);
const digits = v => String(v).replace(/\D/g, "").slice(0, 9);
const fmt = v => (v === "" ? "" : Number(v).toLocaleString("hr-HR"));

const CSS = `
.pf-hd{position:sticky;top:0;z-index:40;background:linear-gradient(135deg,#1a3fbf,#2952e3);color:#fff;padding:14px 16px 14px}
.pf-hd .t{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px}.pf-hd .t button{border:0;background:none;color:#fff;display:flex;padding:0;cursor:pointer}.pf-hd .t small{margin-left:auto;font-weight:600;font-size:12px;opacity:.8}
.pf-bar{display:flex;gap:5px;margin-top:12px}.pf-bar i{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.25);transition:background .3s}.pf-bar i.on{background:#d4f53c}
.pf-sn{font-size:12px;margin-top:7px;opacity:.9}
.pf{padding:16px 14px 110px}.pf h2{font-size:22px;margin:4px 2px 4px;letter-spacing:-.3px}.pf .sub{color:#7a8199;font-size:13px;margin:0 2px 16px}
.pf-f{margin-bottom:18px;position:relative}.pf-l{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:#2b3050;margin:0 2px 7px}.pf-l em{font-style:normal;font-weight:500;color:#9aa0b5}
.pf-in{width:100%;padding:14px;border-radius:14px;border:1.5px solid #e0e4ee;font:inherit;font-size:16px;background:#fff;outline:none;transition:border-color .15s,box-shadow .15s}.pf-in:focus{border-color:#2952e3;box-shadow:0 0 0 4px rgba(41,82,227,.12)}.pf-in.bad{border-color:#d6203a}
.pf-u{position:relative}.pf-u span{position:absolute;right:14px;top:50%;transform:translateY(-50%);color:#7a8199;font-weight:700;pointer-events:none}.pf-u .pf-in{padding-right:46px}
.pf-e{color:#d6203a;font-size:12.5px;margin:6px 2px 0;font-weight:600}
.pf-cats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.pf .vc{position:relative;outline:3px solid transparent;outline-offset:-3px;transition:outline-color .15s,transform .15s}.pf .vc.on{outline-color:#d4f53c}
.pf .vc .ck{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;background:#d4f53c;color:#0e1438;display:flex;align-items:center;justify-content:center}
.pf-rail{display:flex;gap:8px;overflow-x:auto;margin:0 -14px;padding:2px 14px 4px;scrollbar-width:none}.pf-rail::-webkit-scrollbar{display:none}.pf-rail .vc{flex:0 0 31%}
.pf-seg{display:flex;flex-wrap:wrap;gap:8px}.pf-seg button{border:1.5px solid #e0e4ee;background:#fff;border-radius:12px;padding:11px 16px;font:inherit;font-size:14px;font-weight:600;color:#2b3050;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all .15s}.pf-seg button.on{background:#2952e3;border-color:#2952e3;color:#fff}
.pf-seg.full button{flex:1;justify-content:center}
.pf-yr{display:flex;gap:8px;overflow-x:auto;margin:0 -14px;padding:2px 14px 4px;scrollbar-width:none}.pf-yr::-webkit-scrollbar{display:none}.pf-yr button{flex:none;border:1.5px solid #e0e4ee;background:#fff;border-radius:12px;padding:11px 14px;font:inherit;font-size:15px;font-weight:700;color:#2b3050;cursor:pointer}.pf-yr button.on{background:#2952e3;border-color:#2952e3;color:#fff}
.pf-sg{position:absolute;left:0;right:0;top:100%;margin-top:4px;background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(20,30,70,.18);z-index:30;overflow:hidden}.pf-sg button{display:block;width:100%;text-align:left;border:0;background:none;font:inherit;font-size:15px;padding:12px 14px;cursor:pointer;border-bottom:1px solid #f0f2f7}.pf-sg button:last-child{border:0}.pf-sg button:active{background:#eef1ff}.pf-sg b{color:#2952e3}
.pf-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:2px dashed #b9c4ea;background:#f5f7ff;border-radius:18px;padding:30px 16px;cursor:pointer;color:#2952e3;text-align:center;margin-bottom:14px}.pf-drop i{width:58px;height:58px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(41,82,227,.15);margin-bottom:4px}.pf-drop b{font-size:16px}.pf-drop small{color:#7a8199;font-size:12.5px}
.pf-ph{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.pf-ph div{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:#e8ecf7}.pf-ph div:first-child{grid-column:span 2;grid-row:span 2}.pf-ph img{width:100%;height:100%;object-fit:cover;display:block}
.pf-ph .rm{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(14,20,56,.7);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.pf-ph .cv{position:absolute;left:6px;bottom:6px;border:0;border-radius:8px;padding:5px 8px;font:inherit;font-size:11px;font-weight:700;display:flex;align-items:center;gap:4px;cursor:pointer;background:rgba(255,255,255,.92);color:#2b3050}.pf-ph .cv.on{background:#d4f53c;color:#0e1438}
.pf-ta{min-height:140px;resize:vertical;line-height:1.5}
.pf-tips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pf-tips button{border:0;background:#eef1ff;color:#2952e3;border-radius:20px;padding:7px 11px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.pf-hint{display:flex;gap:10px;background:#fff;border-radius:14px;padding:12px 14px;font-size:13px;color:#4a5170;line-height:1.45;align-items:flex-start}.pf-hint svg{color:#2952e3;margin-top:1px}
.pf-sum{background:#fff;border-radius:16px;padding:4px 16px;margin-top:14px}.pf-sum>div{display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #f0f2f7;gap:12px}.pf-sum>div:last-child{border:0}.pf-sum small{display:block;color:#8a90a6;font-size:12px}.pf-sum b{font-size:14px}.pf-sum button{border:0;background:none;color:#2952e3;font:inherit;font-weight:700;font-size:13px;cursor:pointer;flex:none}
.pf-act{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-top:1px solid #e8eaf0;display:flex;gap:10px;padding:12px 14px calc(12px + env(safe-area-inset-bottom,0px));z-index:50}
.pf-act button{border:0;border-radius:14px;padding:15px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.pf-act .bk{background:#f1f3f9;color:#2b3050;flex:0 0 34%}.pf-act .nx{flex:1;background:linear-gradient(135deg,#1a3fbf,#2952e3);color:#fff}.pf-act .pub{flex:1;background:#d4f53c;color:#0e1438}.pf-act button:disabled{opacity:.6}
`;

const Field = ({ label, opt, err, children }) => (
  <div className="pf-f"><div className="pf-l">{label}{opt && <em>nije obavezno</em>}</div>{children}{err && <div className="pf-e">{err}</div>}</div>
);

// Polje s prijedlozima (marka, grad)
const Suggest = ({ value, onChange, list, placeholder, bad, autoFocus }) => {
  const [open, setOpen] = useState(false);
  const q = value.trim().toLowerCase();
  const hits = q ? list.filter(x => x.toLowerCase().startsWith(q) && x.toLowerCase() !== q).slice(0, 6) : [];
  return (<>
    <input className={"pf-in" + (bad ? " bad" : "")} value={value} placeholder={placeholder} autoFocus={autoFocus} autoComplete="off"
      onChange={e => { onChange(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} />
    {open && hits.length > 0 && <div className="pf-sg">{hits.map(h => <button key={h} type="button" onMouseDown={e => e.preventDefault()} onClick={() => { onChange(h); setOpen(false); }}><b>{h.slice(0, q.length)}</b>{h.slice(q.length)}</button>)}</div>}
  </>);
};

export default function PostForm({ me, onBack, onPublish }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ cat: 1, body: "", make: "", model: "", year: "", km: "", fuel: "Dizel", gear: "Ručni", price: "", city: "", phone: me?.phone || "", desc: "" });
  const [ph, setPh] = useState([]);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const yr = useRef();
  const set = (k, v) => { setF(o => ({ ...o, [k]: v })); if (err[k]) setErr(e => ({ ...e, [k]: undefined })); };

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  useEffect(() => { if (step === 0 && f.year && yr.current) yr.current.querySelector(".on")?.scrollIntoView({ inline: "center", block: "nearest" }); }, [step]); // eslint-disable-line

  const check = s => {
    const e = {};
    if (s === 0) {
      if (!f.make.trim()) e.make = "Unesi marku.";
      if (!f.model.trim()) e.model = "Unesi model.";
      if (!f.year) e.year = "Odaberi godinu proizvodnje.";
    }
    if (s === 3) {
      if (!(+f.price > 0)) e.price = "Unesi cijenu.";
      if (!f.city.trim()) e.city = "Unesi grad.";
      if (!/^[+\d\s/()-]{6,}$/.test(f.phone)) e.phone = "Unesi ispravan broj telefona.";
    }
    setErr(e);
    if (Object.keys(e).length) { setTimeout(() => document.querySelector(".pf-e")?.scrollIntoView({ behavior: "smooth", block: "center" }), 30); return false; }
    return true;
  };
  const next = () => { if (check(step)) setStep(step + 1); };
  const back = () => (step ? setStep(step - 1) : onBack());
  const jump = s => { setErr({}); setStep(s); };

  const pick = async e => {
    setBusy(true); const out = [];
    for (const x of [...e.target.files].slice(0, 6 - ph.length)) { const d = await resize(x); if (d) out.push(d); }
    setPh(p => [...p, ...out]); setBusy(false); e.target.value = "";
  };
  const cover = i => setPh(p => [p[i], ...p.filter((_, j) => j !== i)]);

  const publish = async () => {
    for (const s of [0, 3]) if (!check(s)) return setStep(s);
    setBusy(true);
    try { await onPublish({ ...f, cat: +f.cat, body: +f.cat === 1 ? f.body : "", year: +f.year, km: +f.km || 0, price: +f.price, make: f.make.trim(), model: f.model.trim(), city: f.city.trim(), desc: f.desc.trim() }, ph); }
    finally { setBusy(false); }
  };
  const tip = t => set("desc", (f.desc && !/\s$/.test(f.desc) ? f.desc + (/[.!?]$/.test(f.desc) ? " " : ", ") : f.desc) + t);

  const catName = CATS.find(c => c[0] === +f.cat)[2];
  const title = `${f.make} ${f.model}`.trim() || "Tvoje vozilo";

  return (<div className="pf-wrap"><style>{CSS}</style>
    <div className="pf-hd"><div className="t"><button aria-label="Natrag" onClick={back}><Ic n="back" /></button>Predaj oglas<small>Korak {step + 1} od {STEPS.length}</small></div>
      <div className="pf-bar">{STEPS.map((_, i) => <i key={i} className={i <= step ? "on" : ""} />)}</div><div className="pf-sn">{STEPS[step]}</div></div>

    <div className="pf">
      {step === 0 && <>
        <h2>Što prodaješ?</h2><p className="sub">Odaberi kategoriju i osnovne podatke o vozilu.</p>
        <Field label="Kategorija"><div className="pf-cats">{CATS.map(c => <button key={c[0]} type="button" className={"vc" + (+f.cat === c[0] ? " on" : "")} onClick={() => { set("cat", c[0]); if (c[0] !== 1) set("body", ""); }}>
          {+f.cat === c[0] && <span className="ck"><Ic n="check" s={14} w={3} /></span>}<Vehicle k={c[3]} /><b>{c[2]}</b></button>)}</div></Field>
        {+f.cat === 1 && <Field label="Vrsta karoserije" opt><div className="pf-rail">{BODY.map(([k, l]) => <button key={k} type="button" className={"vc" + (f.body === k ? " on" : "")} onClick={() => set("body", f.body === k ? "" : k)}>
          {f.body === k && <span className="ck"><Ic n="check" s={14} w={3} /></span>}<Vehicle k={k} /><b>{l}</b></button>)}</div></Field>}
        <Field label="Marka" err={err.make}><Suggest value={f.make} onChange={v => set("make", v)} list={MAKES} placeholder="npr. Volkswagen" bad={err.make} /></Field>
        <Field label="Model" err={err.model}><input className={"pf-in" + (err.model ? " bad" : "")} value={f.model} onChange={e => set("model", e.target.value)} placeholder="npr. Golf 7 1.6 TDI" /></Field>
        <Field label="Godina proizvodnje" err={err.year}><div className="pf-yr" ref={yr}>{YEARS.map(y => <button key={y} type="button" className={+f.year === y ? "on" : ""} onClick={() => set("year", y)}>{y}</button>)}</div></Field>
      </>}

      {step === 1 && <>
        <h2>Detalji vozila</h2><p className="sub">Kupci najčešće filtriraju po ovim podacima.</p>
        <Field label="Kilometraža" opt><div className="pf-u"><input className="pf-in" inputMode="numeric" value={fmt(f.km)} onChange={e => set("km", digits(e.target.value))} placeholder="npr. 120.000" /><span>km</span></div></Field>
        <Field label="Gorivo"><div className="pf-seg">{FUELS.map(x => <button key={x} type="button" className={f.fuel === x ? "on" : ""} onClick={() => set("fuel", x)}>{f.fuel === x && <Ic n="check" s={15} w={3} />}{x}</button>)}</div></Field>
        <Field label="Mjenjač"><div className="pf-seg full">{GEARS.map(x => <button key={x} type="button" className={f.gear === x ? "on" : ""} onClick={() => set("gear", x)}>{f.gear === x && <Ic n="check" s={15} w={3} />}{x}</button>)}</div></Field>
      </>}

      {step === 2 && <>
        <h2>Fotografije</h2><p className="sub">Oglasi s fotografijama dobiju puno više poziva. Dodaj do 6 fotografija.</p>
        {ph.length < 6 && <label className="pf-drop"><i><Ic n="camera" s={28} /></i><b>{busy ? "Učitavam…" : ph.length ? "Dodaj još fotografija" : "Dodaj fotografije"}</b><small>{ph.length}/6 · prva fotografija je naslovna</small><input type="file" accept="image/*" multiple hidden onChange={pick} /></label>}
        {ph.length > 0 && <div className="pf-ph">{ph.map((p, i) => <div key={p.slice(-40) + i}><img src={p} alt="" />
          <button className="rm" aria-label="Ukloni" onClick={() => setPh(ph.filter((_, j) => j !== i))}><Ic n="x" s={14} w={2.6} /></button>
          <button className={"cv" + (i === 0 ? " on" : "")} onClick={() => cover(i)}><Ic n="star" s={12} fill={i === 0 ? "currentColor" : "none"} />{i === 0 ? "Naslovna" : "Postavi"}</button></div>)}</div>}
        <div className="pf-hint" style={{ marginTop: 14 }}><Ic n="camera" s={18} /><span>Savjet: slikaj vozilo po danu, sprijeda, straga, sa strane i unutrašnjost. Dodirni <b>Postavi</b> da fotografija postane naslovna.</span></div>
      </>}

      {step === 3 && <>
        <h2>Cijena i kontakt</h2><p className="sub">Kako će te kupci kontaktirati.</p>
        <Field label="Cijena" err={err.price}><div className="pf-u"><input className={"pf-in" + (err.price ? " bad" : "")} inputMode="numeric" value={fmt(f.price)} onChange={e => set("price", digits(e.target.value))} placeholder="npr. 12.500" /><span>€</span></div></Field>
        <Field label="Grad" err={err.city}><Suggest value={f.city} onChange={v => set("city", v)} list={CITIES} placeholder="npr. Zagreb" bad={err.city} /></Field>
        <Field label="Telefon" err={err.phone}><input className={"pf-in" + (err.phone ? " bad" : "")} type="tel" inputMode="tel" value={f.phone} onChange={e => set("phone", e.target.value)} placeholder="+385 9x xxx xxxx" /></Field>
        <Field label={<span>Opis</span>} opt>
          <textarea className="pf-in pf-ta" maxLength={MAXD} value={f.desc} onChange={e => set("desc", e.target.value)} placeholder="Opiši stanje vozila, servisnu povijest, opremu…" />
          <div className="pf-l" style={{ margin: "6px 2px 0", fontWeight: 500, color: f.desc.length > MAXD * .9 ? "#d6203a" : "#9aa0b5" }}><span>Dodirni za brzi unos:</span><span>{f.desc.length}/{MAXD}</span></div>
          <div className="pf-tips">{TIPS.map(t => <button key={t} type="button" onClick={() => tip(t)}>+ {t.trim()}</button>)}</div>
        </Field>
      </>}

      {step === 4 && <>
        <h2>Pregled oglasa</h2><p className="sub">Ovako će tvoj oglas izgledati kupcima.</p>
        <div className="card" style={{ margin: 0, cursor: "default" }}>
          <div className="ph">{ph[0] ? <img src={ph[0]} alt="" /> : <div className="vph"><Vehicle k={+f.cat === 1 && BN[f.body] ? f.body : CATS.find(c => c[0] === +f.cat)[3]} /></div>}<div className="price">{f.price ? eur(f.price) : "— €"}</div><div className="new">NOVO</div></div>
          <div className="cb"><div className="ct">{title}</div>
            <div className="tags"><span><Ic n="cal" s={14} />{f.year || "—"}</span><span><Ic n="gauge" s={14} />{fmt(f.km || 0)} km</span><span><Ic n="fuel" s={14} />{f.fuel}</span><span><Ic n="gear" s={14} />{f.gear}</span></div>
            <div className="foot"><span><Ic n="pin" s={14} />{f.city || "—"}</span><span><Ic n="camera" s={14} />{ph.length} foto</span></div></div>
        </div>
        <div className="pf-sum">
          {[[0, "Vozilo", `${catName}${+f.cat === 1 && BN[f.body] ? " · " + BN[f.body] : ""}`], [1, "Detalji", `${fmt(f.km || 0)} km · ${f.fuel} · ${f.gear}`], [2, "Fotografije", ph.length ? `${ph.length} fotografij${ph.length === 1 ? "a" : ph.length < 5 ? "e" : "a"}` : "Bez fotografija"], [3, "Kontakt", `${f.city} · ${f.phone}`], [3, "Opis", f.desc.trim() ? f.desc.trim().slice(0, 60) + (f.desc.trim().length > 60 ? "…" : "") : "Bez opisa"]].map(([s, l, v], i) =>
            <div key={i}><span><small>{l}</small><b>{v}</b></span><button onClick={() => jump(s)}>Uredi</button></div>)}
        </div>
      </>}
    </div>

    <div className="pf-act">
      {step > 0 && <button className="bk" onClick={back} disabled={busy}><Ic n="back" s={18} />Natrag</button>}
      {step < 4 ? <button className="nx" onClick={next}>{step === 3 ? "Pregledaj oglas" : "Dalje"}<Ic n="arrow" s={18} /></button>
        : <button className="pub" onClick={publish} disabled={busy}>{busy ? "Objavljujem…" : <><Ic n="check" s={18} w={2.6} />Objavi oglas</>}</button>}
    </div>
  </div>);
}
