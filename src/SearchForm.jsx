// Zaslon "Traži" (mobitel): kategorije kao ikone, marka i model s logotipima, sklopive grupe filtera
// i stalna tipka "Prikaži N oglasa" pri dnu.
import { useState } from "react";
import { Ic } from "./icons.jsx";
import { CATS, BODY, BN, FUELS, GEARS, COLORS, DRIVES, TOP_MAKES, OTHER_MAKES, MODELS } from "./data.js";
import { logoOf } from "./Home.jsx";
import { SearchBox } from "./Suggest.jsx";

const CAT_IC = { 1: "car", 2: "moto", 3: "truck", 4: "wrench", 5: "classic", 6: "boat" };
const TOP8 = ["Volkswagen", "Mercedes-Benz", "BMW", "Audi", "Škoda", "Ford", "Opel", "Renault"];
const k1 = n => (+n).toLocaleString("hr-HR");
const yrs = Array.from({ length: new Date().getFullYear() - 1959 }, (_, k) => new Date().getFullYear() - k);

// Izvan komponente, da se polja unutar grupe ne ponovno montiraju (i ne gube fokus) pri svakom tipkanju
const Sec = ({ k, ic, t, hint, open, sub, tog, children }) => <div className={"sfs" + (open[k] ? " op" : "")}>
  <button className="sfh" onClick={() => tog(k)} aria-expanded={!!open[k]}><span className="sfi"><Ic n={ic} s={21} /></span><span className="sft"><b>{t}</b><small className={sub[k] ? "on" : ""}>{sub[k] || hint}</small></span><Ic n="down" s={20} className="sfc" /></button>
  {open[k] && <div className="sfb">{children}</div>}</div>;

export function SearchForm({ ads, cat, setCat, fl, setFl, setF, body, setBody, q, setQ, count, onShow, onAllMakes, onClear, onPick }) {
  const [open, setOpen] = useState({ mk: true });
  const tog = k => setOpen(o => ({ ...o, [k]: !o[k] }));
  const S = (k, l, opts) => <label className="fl"><span>{l}</span><select className="sel" value={fl[k]} onChange={e => setF(k, e.target.value)}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  const N = (k, l, ph) => <label className="fl"><span>{l}</span><input className="in" type="number" inputMode="numeric" min="0" value={fl[k]} onChange={e => setF(k, e.target.value)} placeholder={ph} /></label>;
  const T = (k, l) => <button className={fl[k] ? "on" : ""} onClick={() => setF(k, fl[k] ? "" : "1")}>{l}</button>;
  const c = cat || 1, top = c === 1 ? TOP8 : (TOP_MAKES[c] || []).slice(0, 8);
  const allMakes = [...new Set([...(TOP_MAKES[c] || []), ...(OTHER_MAKES[c] || []), ...ads.filter(a => a.cat === c).map(a => a.make)])].filter(Boolean).sort((x, y) => x.localeCompare(y, "hr"));
  const models = fl.make ? [...new Set([...(MODELS[fl.make] || []), ...ads.filter(a => a.make === fl.make).map(a => a.model)])].filter(Boolean).sort((x, y) => x.localeCompare(y, "hr")) : [];
  const pickMake = m => { if (!cat) setCat(1); setFl(o => ({ ...o, make: o.make === m ? "" : m, model: "" })); };
  const cities = [...new Set(ads.map(a => a.city).filter(Boolean))].sort((x, y) => x.localeCompare(y, "hr"));
  const j = a => a.filter(Boolean).join(" · ");
  const sub = {
    mk: j([fl.make, fl.model]),
    fin: j([fl.pmin && "od " + k1(fl.pmin) + " €", fl.pmax && "do " + k1(fl.pmax) + " €", fl.ymin && "od " + fl.ymin + ".", fl.ymax && "do " + fl.ymax + ".", fl.kmax && "do " + k1(fl.kmax) + " km"]),
    teh: j([BN[body], fl.fuel, fl.gear, fl.ksmin && "od " + fl.ksmin + " KS", fl.drive, fl.color]),
    loc: fl.city,
    st: j([fl.cond === "novo" ? "Nova" : fl.cond === "rab" ? "Rabljena" : "", fl.biz === "biz" ? "Autokuće" : fl.biz === "priv" ? "Privatni" : "", fl.dmg === "no" ? "Bez oštećenih" : fl.dmg === "only" ? "Oštećena" : "", fl.war && "Garancija", fl.noacc && "Nije udaren", fl.service && "Serv. knjiga", fl.eco && "Hibrid / el."]),
  };
  const sp = { open, sub, tog };
  const any = q || cat || body || Object.values(fl).some(Boolean);
  return <div className="sfm">
    <div className="shd sfhd"><SearchBox q={q} setQ={setQ} ads={ads} onPick={onPick} onEnter={onShow} />
      {any && <button className="ib sfclr" aria-label="Očisti sve" onClick={onClear}><Ic n="trash" s={20} /></button>}</div>
    <div className="sfcat" role="tablist">{CATS.map(([id, , l]) => <button key={id} role="tab" aria-selected={cat === id} className={cat === id ? "on" : ""} onClick={() => { setCat(cat === id ? 0 : id); if (id !== 1) setBody(""); if (cat !== id) setFl(o => ({ ...o, make: "", model: "" })); }}><Ic n={CAT_IC[id]} s={26} w={1.7} /><small>{l.split(" ")[0]}</small></button>)}</div>
    <div className="sfw">
      {c !== 4 && <Sec {...sp} k="mk" ic="tag" t="Marka i model" hint="Sve marke">
        <div className="sfg">{top.map(m => <button key={m} className={fl.make === m ? "on" : ""} onClick={() => pickMake(m)} aria-label={m}>{logoOf(m) ? <><img src={logoOf(m)} alt="" /><small>{m.replace("Mercedes-Benz", "Mercedes")}</small></> : <b>{m}</b>}</button>)}</div>
        {c === 1 ? <button className="sfall" onClick={onAllMakes}>{fl.make && !top.includes(fl.make) ? `Marka: ${fl.make}` : "Sve marke"}</button>
          : <label className="fl" style={{ marginTop: 10 }}><span>Marka</span><select className="sel" value={fl.make} onChange={e => setFl(o => ({ ...o, make: e.target.value, model: "" }))}><option value="">Sve marke</option>{allMakes.map(m => <option key={m}>{m}</option>)}</select></label>}
        {fl.make && <label className="fl" style={{ marginTop: 10 }}><span>Model</span><select className="sel" value={fl.model} onChange={e => setF("model", e.target.value)}><option value="">Svi modeli</option>{models.map(m => <option key={m}>{m}</option>)}</select></label>}
      </Sec>}
      <Sec {...sp} k="fin" ic="euro" t="Cijena i godište" hint="Cijena, godište, kilometraža"><div className="fgrid">
        {N("pmin", "Cijena od", "€")}{N("pmax", "Cijena do", "€")}
        {S("ymin", "Godište od", [["", "Sva"], ...yrs.map(y => [y, y])])}{S("ymax", "Godište do", [["", "Sva"], ...yrs.map(y => [y, y])])}
        <div className="fl fwide">{S("kmax", "Kilometraža do", [["", "Sve"], ...[10000, 25000, 50000, 75000, 100000, 150000, 200000, 300000].map(k => [k, k1(k) + " km"])])}</div></div></Sec>
      <Sec {...sp} k="teh" ic="gauge" t="Tehnički podaci" hint="Karoserija, gorivo, mjenjač, snaga"><div className="fgrid">
        {c === 1 && <label className="fl"><span>Karoserija</span><select className="sel" value={body} onChange={e => setBody(e.target.value)}><option value="">Sve</option>{BODY.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>}
        {S("fuel", "Gorivo", [["", "Sva goriva"], ...FUELS.map(x => [x, x])])}{S("gear", "Mjenjač", [["", "Svi"], ...GEARS.map(x => [x, x])])}
        {S("ksmin", "Snaga od", [["", "Sve"], ...[75, 100, 125, 150, 200, 250, 300].map(k => [k, k + " KS"])])}{S("drive", "Pogon", [["", "Svi"], ...DRIVES.map(x => [x, x])])}{S("color", "Boja", [["", "Sve boje"], ...COLORS.map(x => [x, x])])}</div></Sec>
      <Sec {...sp} k="loc" ic="pin" t="Lokacija" hint="Cijela Hrvatska">{S("city", "Grad", [["", "Svi gradovi"], ...cities.map(x => [x, x])])}</Sec>
      <Sec {...sp} k="st" ic="shield" t="Stanje i prodavač" hint="Novo, garancija, autokuće"><div className="fgrid">
        {S("cond", "Novo / rabljeno", [["", "Sva vozila"], ["novo", "Nova"], ["rab", "Rabljena"]])}{S("biz", "Prodavač", [["", "Svi"], ["biz", "Autokuće"], ["priv", "Privatni"]])}
        <div className="fl fwide">{S("dmg", "Oštećena vozila", [["", "Prikaži sva"], ["no", "Bez oštećenih"], ["only", "Samo oštećena / u kvaru"]])}</div>
        <div className="fl fwide"><div className="fchk">{T("war", "S garancijom")}{T("noacc", "Nije udaren")}{T("service", "Serv. knjiga")}{T("eco", "Hibrid i električni")}</div></div></div></Sec>
    </div>
    <div className="sfbar"><button className="sfx" onClick={onClear} disabled={!any}>Očisti</button><button className="sfgo" onClick={onShow}><Ic n="search" s={19} w={2.4} />{count ? `Prikaži ${k1(count)} ${count % 10 === 1 && count % 100 !== 11 ? "oglas" : "oglasa"}` : "Nema oglasa"}</button></div>
  </div>;
}

export const SEARCHFORM_CSS = `
.sfhd{display:flex;align-items:center;gap:8px;padding:14px 12px}.sfhd .srch{flex:1}.sfclr{color:#fff;background:rgba(255,255,255,.14);flex:none}
.sfcat{display:flex;background:#fff;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}.sfcat::-webkit-scrollbar{display:none}
.sfcat button{flex:1 0 60px;border:0;background:none;padding:12px 4px 9px;display:flex;flex-direction:column;align-items:center;gap:4px;color:#7a8194;font:inherit;cursor:pointer;border-bottom:3px solid transparent}.sfcat button:not(.on){color:var(--mut)}
.sfcat button small{font-size:var(--fs-xs);font-weight:700}.sfcat button.on{color:var(--brand);border-bottom-color:var(--brand)}
.sfw{padding:12px 12px calc(150px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px}
.sfs{background:#fff;border-radius:18px;overflow:hidden}.sfh{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:12px 14px;font:inherit;color:inherit;cursor:pointer;text-align:left}
.sfi{width:42px;height:42px;border-radius:12px;background:#eef1fb;color:var(--brand);display:flex;align-items:center;justify-content:center;flex:none}
.sft{flex:1;min-width:0;display:flex;flex-direction:column}.sft b{font-size:var(--fs-md)}.sft small{font-size:var(--fs-sm);color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sft small.on{color:var(--brand);font-weight:700}
.sfc{color:var(--mut);transition:transform .2s}.sfs.op .sfc{transform:rotate(180deg)}.sfb{padding:2px 14px 16px}.sfb .fgrid{padding:0}
.sfg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.sfg button{aspect-ratio:1/1;border:1.5px solid #eef0f5;background:#f6f7fb;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;font:inherit;color:inherit;padding:6px}
.sfg button img{max-width:84%;max-height:46%;width:auto;height:auto;object-fit:contain}.sfg button>b{font-size:var(--fs-xs);text-align:center}.sfg button small{font-size:var(--fs-xs);font-weight:600;color:var(--mut)}.sfg button.on{border-color:var(--brand);background:#eef1fb}.sfg button.on small{color:var(--brand)}
.sfall{width:100%;margin-top:12px;height:46px;border:1.5px solid var(--brand);border-radius:14px;background:none;color:var(--brand);font:inherit;font-weight:800;font-size:var(--fs-md);cursor:pointer}
.sfbar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(64px + env(safe-area-inset-bottom,0px));width:100%;max-width:480px;display:flex;gap:10px;padding:10px 12px;background:linear-gradient(transparent,var(--bg) 30%);z-index:20}
.sfx{flex:0 0 34%;height:52px;border:1.5px solid #c9d0e3;border-radius:16px;background:#fff;font:inherit;font-weight:800;font-size:var(--fs-md);color:#2b3142;cursor:pointer}.sfx:disabled{opacity:.5}
.sfgo{flex:1;height:52px;border:0;border-radius:16px;background:var(--brand);color:#fff;font:inherit;font-weight:800;font-size:var(--fs-md);display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;box-shadow:0 6px 18px rgba(41,82,227,.3)}
html.dark .sfcat{background:#161925;border-color:var(--dk-surface-2)}html.dark .sfcat button{color:#8b92a6}html.dark .sfcat button.on{color:var(--dk-accent);border-bottom-color:var(--dk-accent)}
html.dark .sfs{background:var(--dk-surface)}html.dark .sfi{background:var(--dk-surface-2);color:var(--dk-accent)}html.dark .sft small.on{color:var(--dk-accent)}
html.dark .sfg button{background:#f4f5f8;border-color:var(--dk-surface-2)}html.dark .sfg button>b{color:var(--text)}html.dark .sfg button small{color:#5d6478}html.dark .sfg button.on{border-color:var(--dk-accent);box-shadow:0 0 0 2px var(--dk-accent)}
html.dark .sfall{border-color:var(--dk-accent);color:var(--dk-accent)}html.dark .sfbar{background:linear-gradient(transparent,var(--dk-bg) 30%)}html.dark .sfx{background:var(--dk-surface);border-color:#3a3f52;color:#e6e8f0}
`;
