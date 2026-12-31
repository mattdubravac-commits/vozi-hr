// Dijelovi početne stranice: brza pretraga, popularne pretrage, marke, gradovi, trgovci i savjeti
import { useState, useMemo } from "react";
import { Ic } from "./icons.jsx";
import { BODY, FUELS, GEARS, MAKES, MODELS, OTHER_MAKES, TOP_MAKES, eur, fold, startsWord } from "./data.js";
import { GUIDES } from "./Guides.jsx";

const n0 = n => n.toLocaleString("hr-HR");
const PRICES = [1000, 2500, 5000, 7500, 10000, 15000, 20000, 25000, 30000, 40000, 50000, 75000, 100000];
const KMS = [10000, 25000, 50000, 75000, 100000, 150000, 200000, 250000];
const YEAR = new Date().getFullYear(), YEARS = Array.from({ length: YEAR - 1979 }, (_, i) => YEAR - i);

// Isti uvjeti kao na stranici Traži (osobni automobili)
const match = (a, f) => a.cat === 1 && (!f.make || a.make === f.make) && (!f.model || a.model === f.model) && (!f.pmin || a.price >= +f.pmin) && (!f.pmax || a.price <= +f.pmax)
  && (!f.ymin || a.year >= +f.ymin) && (!f.kmax || a.km <= +f.kmax) && (!f.body || a.body === f.body) && (!f.gear || a.gear === f.gear) && (!f.fuel || a.fuel === f.fuel) && (!f.war || a.details?.war > 0);

export function QuickSearch({ ads, onSearch, compact }) {
  const [more, setMore] = useState(false);
  const [f, setF] = useState({ make: "", model: "", pmin: "", pmax: "", ymin: "", kmax: "", body: "", gear: "", fuel: "", war: "" });
  const set = (k, v) => setF(o => ({ ...o, [k]: v, ...(k === "make" ? { model: "" } : {}) }));
  const n = useMemo(() => ads.filter(a => match(a, f)).length, [ads, f]);
  const models = f.make ? [...new Set([...(MODELS[f.make] || []), ...ads.filter(a => a.make === f.make).map(a => a.model)])].sort((x, y) => x.localeCompare(y, "hr")) : [];
  const S = (k, label, first, opts) => <label className="qs-f"><span>{label}</span><select value={f[k]} onChange={e => set(k, e.target.value)} disabled={k === "model" && !f.make}><option value="">{first}</option>{opts}</select></label>;
  return <div className="qs">
    <div className="qs-h"><b>Brza pretraga automobila</b><button onClick={() => onSearch({ cat: 1 })}>Sve opcije<Ic n="sliders" s={15} /></button></div>
    <div className="qs-g">
      {S("make", "Marka", "Sve marke", <><optgroup label="Najtraženije">{TOP_MAKES[1].map(m => <option key={"t" + m} value={m}>{m}</option>)}</optgroup><optgroup label="Sve marke">{MAKES.map(m => <option key={m} value={m}>{m}</option>)}</optgroup></>)}
      {S("model", "Model", f.make ? "Svi modeli" : "Prvo marka", models.map(m => <option key={m}>{m}</option>))}
      {(!compact || more) && S("pmin", "Cijena od", "Bilo koja", PRICES.map(p => <option key={p} value={p}>{n0(p)} €</option>))}
      {S("pmax", "Cijena do", "Bez granice", PRICES.map(p => <option key={p} value={p}>do {n0(p)} €</option>))}
      {S("ymin", "Godište od", "Sva godišta", YEARS.map(y => <option key={y} value={y}>od {y}.</option>))}
      {(!compact || more) && <>{S("kmax", "Kilometraža do", "Bez granice", KMS.map(k => <option key={k} value={k}>do {n0(k)} km</option>))}
      {S("body", "Karoserija", "Sve", BODY.map(([v, t]) => <option key={v} value={v}>{t}</option>))}
      {S("fuel", "Gorivo", "Sva goriva", FUELS.map(x => <option key={x}>{x}</option>))}
      {S("gear", "Mjenjač", "Svi", GEARS.map(x => <option key={x}>{x}</option>))}
      <label className="qs-c"><input type="checkbox" checked={!!f.war} onChange={e => set("war", e.target.checked ? "1" : "")} /><span>Samo s garancijom</span></label></>}
    </div>
    {compact && (k => <button className="qs-more" onClick={() => setMore(!more)} aria-expanded={more}><Ic n="sliders" s={15} />{more ? "Manje filtera" : "Više filtera"}{!more && k > 0 && <em>{k}</em>}<Ic n="down" s={15} className={more ? "rot" : ""} /></button>)(["pmin", "kmax", "body", "fuel", "gear", "war"].filter(k => f[k]).length)}
    <button className="qs-go" onClick={() => onSearch({ cat: 1, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) })}><Ic n="search" s={18} />Prikaži {n0(n)} {n % 10 === 1 && n % 100 !== 11 ? "vozilo" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "vozila" : "vozila"}</button>
  </div>;
}

// Popularne marke s logotipima (slike u public/marke/<naziv>.webp)
export const BRANDS = [["Audi", "audi"], ["BMW", "bmw"], ["Citroën", "citroen"], ["Ford", "ford"], ["Mercedes-Benz", "mercedes-benz", "Mercedes"], ["Peugeot", "peugeot"], ["Renault", "renault"], ["Škoda", "skoda"], ["Toyota", "toyota"], ["Volkswagen", "volkswagen", "VW"]];
export function BrandGrid({ ads, onPick, wide }) {
  const cnt = m => ads.filter(a => a.cat === 1 && a.make === m).length;
  return <div className="brg">{BRANDS.map(([m, f, short]) => { const n = cnt(m), lbl = wide ? m.replace("Mercedes-Benz", "Mercedes") : short || m;
    return <button key={m} onClick={() => onPick(m)} aria-label={m}><span className="brl"><img src={`/marke/${f}.webp`} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = "none"; e.currentTarget.nextSibling.style.display = "flex"; }} /><i style={{ display: "none" }}>{m[0]}</i></span><b className={lbl.length > 9 ? "lng" : ""}>{lbl}</b><small>{n > 0 ? `${n0(n)} ${n % 10 === 1 && n % 100 !== 11 ? "oglas" : "oglasa"}` : "\u00a0"}</small></button>; })}</div>;
}

// Sve marke automobila: abecedni popis s pretragom, brojem oglasa i logotipom gdje postoji
const LOGOS = new Set("abarth alfa-romeo aprilia aston-martin audi austin benelli bentley bmw byd cadillac chevrolet chrysler citroen cupra dacia daewoo daf daihatsu dodge ds ducati ferrari fiat ford harley-davidson honda husqvarna hyundai infiniti isuzu iveco jaguar jeep kawasaki kia ktm lada lamborghini lancia land-rover lexus lotus man maserati mazda mercedes-benz mg mini mitsubishi nissan opel peugeot piaggio porsche renault rolls-royce rover saab scania seat skoda smart ssangyong subaru suzuki tesla toyota trabant triumph vespa volkswagen volvo yamaha zastava".split(" "));
export const logoOf = m => { const f = String(m || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); return LOGOS.has(f) ? `/marke/${f}.webp` : ""; };
export function AllMakes({ ads, onPick }) {
  const [q, setQ] = useState("");
  const cnt = useMemo(() => ads.reduce((o, a) => (a.cat === 1 && a.make ? { ...o, [a.make]: (o[a.make] || 0) + 1 } : o), {}), [ads]);
  const all = useMemo(() => [...new Set([...TOP_MAKES[1], ...OTHER_MAKES[1], ...Object.keys(cnt)])].sort((x, y) => x.localeCompare(y, "hr")), [cnt]);
  const t = fold(q.trim()), l = all.filter(m => !t || startsWord(m, q));
  const groups = l.reduce((g, m) => { const k = m[0].toUpperCase(); (g[k] = g[k] || []).push(m); return g; }, {});
  return <div className="amk">
    <div className="srch amk-s"><Ic n="search" s={18} /><input className="in" placeholder="Traži marku…" value={q} onChange={e => setQ(e.target.value)} aria-label="Traži marku" /></div>
    {Object.entries(groups).map(([k, ms]) => <div key={k} id={"mk-" + k} className="amk-g"><div className="amk-l">{k}</div>
      {ms.map(m => <button key={m} className="amk-r" onClick={() => onPick(m)}><span className="amk-i">{logoOf(m) ? <img src={logoOf(m)} alt="" loading="lazy" width="40" height="32" /> : <i>{m[0]}</i>}</span><b>{m}</b><small>{cnt[m] ? `${n0(cnt[m])} ${cnt[m] % 10 === 1 && cnt[m] % 100 !== 11 ? "oglas" : "oglasa"}` : ""}</small><Ic n="back" s={16} /></button>)}</div>)}
    {!l.length && <div className="cm" style={{ textAlign: "center", padding: 24 }}>Nema marke „{q}”.</div>}
  </div>;
}

// Najzastupljenije marke i gradovi
const top = (ads, key, max) => Object.entries(ads.reduce((m, a) => (a[key] ? { ...m, [a[key]]: (m[a[key]] || 0) + 1 } : m), {})).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], "hr")).slice(0, max);
export function TopList({ ads, k, max, onPick, icon }) {
  const l = top(ads, k, max);
  if (!l.length) return null;
  return <div className="hchips">{l.map(([v, n]) => <button key={v} onClick={() => onPick(v)}>{icon && <Ic n={icon} s={14} />}{v}<small>{n0(n)}</small></button>)}</div>;
}

// Trgovci (poslovni računi) s po tri vozila
export function Dealers({ ads, profs, go, thumb }) {
  const l = Object.values(profs).filter(p => p.biz).map(p => ({ p, ads: ads.filter(a => a.owner === p.id).sort((x, y) => (y.featured - x.featured) || y.created - x.created) })).filter(x => x.ads.length).sort((x, y) => y.ads.length - x.ads.length).slice(0, 6);
  if (!l.length) return null;
  return <div className="dlr">{l.map(({ p, ads: a }) => { const city = top(a, "city", 1)[0]?.[0];
    return <div key={p.id} className="dlr-c">
      <button className="dlr-h" onClick={() => go("prodavac", p.id)}>{p.logo ? <img src={p.logo} alt="" /> : <span className="dlr-i">{(p.company || "?").slice(0, 2).toUpperCase()}</span>}<span><b>{p.company || "Autokuća"}{p.phone_verified && <Ic n="badge" s={14} />}</b><small>{city ? city + " · " : ""}{a.length} {a.length % 10 === 1 && a.length % 100 !== 11 ? "vozilo" : "vozila"}</small></span><Ic n="arrow" s={17} /></button>
      <div className="dlr-a">{a.slice(0, 3).map(x => <button key={x.id} onClick={() => go("ad", x.id)}><span className="dlr-t">{thumb(x)}</span><b>{eur(x.price)}</b><small>{x.make} {x.model}</small></button>)}</div>
    </div>; })}</div>;
}

// Kratki pregled vodiča
export function GuideCards({ go }) {
  return <div className="gcards">{GUIDES.map(g => <button key={g.slug} onClick={() => go("savjeti", g.slug)}><span className="gi"><Ic n={g.icon} s={20} /></span><b>{g.title}</b><small>{g.lead}</small></button>)}</div>;
}

export function Trust() {
  return <div className="trust">{[["badge", "Ocjene i potvrđeni prodavači", "Ocjene kupaca, potvrđeni brojevi telefona i podaci o autokućama."], ["chat", "Poruke bez otkrivanja podataka", "Dopisuj se s prodavačem u aplikaciji, bez dijeljenja e-pošte."], ["plus", "Besplatna objava", "Oglas objaviš za par minuta, bez pretplate i skrivenih troškova."]].map(([i, t, d]) => <div key={t}><span><Ic n={i} s={20} /></span><b>{t}</b><small>{d}</small></div>)}</div>;
}

export const HOME_CSS = `
.hk-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 12px}
.hk-rail{display:flex;gap:10px;overflow-x:auto;padding:2px 12px 6px;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.hk-rail::-webkit-scrollbar{display:none}.hk-rail .hk{flex:0 0 46%;scroll-snap-align:start}
.hk{position:relative;background:#fff;border-radius:14px;overflow:hidden;cursor:pointer;box-shadow:0 2px 10px rgba(20,30,70,.06);min-width:0}.hk.is-feat{box-shadow:0 0 0 2px #f5b400}.hk.is-sold{opacity:.6}
.hk-ph{position:relative;aspect-ratio:4/3;background:#e8ecf7}.hk-ph img{width:100%;height:100%;object-fit:cover;display:block}
.hk-bg{position:absolute;left:8px;top:8px;font-size:var(--fs-xs);font-weight:800;padding:3px 7px;border-radius:7px;display:flex;align-items:center;gap:3px}.hk-bg.nw{background:var(--lime);color:var(--ink)}.hk-bg.feat{background:#f5b400;color:#1a1300}.hk-bg.sold{background:#1a1a2e;color:#fff}
.hk-b{padding:8px 10px 10px;min-width:0}.hk-p{display:block;font-size:var(--fs-md);font-weight:800;color:var(--brand)}.hk-t{font-size:var(--fs-sm);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.hk-m,.hk-c{font-size:var(--fs-xs);color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hk-c{display:flex;align-items:center;gap:3px;margin-top:3px}.hk-c svg{flex:none}
.hk .hrt{top:2px;right:2px;padding:5px}
html.dark .hk{background:var(--dk-surface)}html.dark .hk-p{color:var(--lime)}html.dark .hk-ph{background:var(--dk-surface-2)}
.hsr{margin-top:14px}.hsr .srch .in{background:#fff;border:0;height:50px;border-radius:14px;font-size:var(--fs-md);color:var(--text)}.hsr .srch>svg{color:var(--mut)}
.hqc{display:flex;gap:8px;overflow-x:auto;margin:12px -16px 0;padding:0 16px 2px;scrollbar-width:none}.hqc::-webkit-scrollbar{display:none}
.hqc button{flex:none;min-height:40px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;border-radius:20px;padding:0 14px;font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px}.hqc button.all{background:#fff;color:var(--brand);border-color:#fff}
html.dark .hsr .srch .in{background:var(--dk-surface);color:#e6e8f0}html.dark .hqc button.all{background:var(--dk-surface);color:var(--dk-accent);border-color:var(--dk-surface)}
.promo{background:var(--lime)!important;color:var(--ink)!important;box-shadow:0 6px 18px rgba(140,170,0,.25)!important}.promo i{background:var(--ink)!important;color:var(--lime)!important}.promo small{color:#2f3a0a!important}.promo .go{color:var(--ink)!important}html.dark button.promo{background:var(--lime)!important;color:var(--ink)!important}html.dark button.promo small{color:#2f3a0a!important}html.dark button.promo i{background:var(--ink)!important;color:var(--lime)!important}html.dark button.promo .go{color:var(--ink)!important}
.amk{padding:14px 12px 30px}.wide .amk{padding:14px 0 30px;max-width:760px;margin:0 auto}.amk-s{margin-bottom:12px}.amk-g{scroll-margin-top:80px}.amk-l{font-size:var(--fs-sm);font-weight:800;color:var(--mut);margin:16px 4px 6px}
.amk-r{display:flex;align-items:center;gap:12px;width:100%;border:0;background:#fff;padding:10px 12px;font:inherit;color:inherit;cursor:pointer;text-align:left;border-bottom:1px solid #eef0f5}.amk-g .amk-r:nth-child(2){border-radius:14px 14px 0 0}.amk-g .amk-r:last-child{border-radius:0 0 14px 14px;border-bottom:0}.amk-g .amk-r:nth-child(2):last-child{border-radius:14px}
.amk-i{width:40px;height:32px;display:flex;align-items:center;justify-content:center;flex:none}.amk-i img{max-width:100%;max-height:100%;object-fit:contain}.amk-i i{width:30px;height:30px;border-radius:50%;background:#eef0f5;color:var(--brand);font-style:normal;font-weight:800;font-size:var(--fs-sm);display:flex;align-items:center;justify-content:center}
.amk-r b{flex:1;font-size:var(--fs-md)}.amk-r small{color:var(--mut);font-size:var(--fs-xs)}.amk-r>svg{transform:rotate(180deg);opacity:.4}
html.dark .amk-r{background:var(--dk-surface);border-color:#2a2f40}html.dark .amk-i i{background:var(--dk-surface-2);color:var(--dk-accent)}html.dark .amk-i img{background:#f4f5f8;border-radius:6px;padding:2px}
.brg{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:0 0 6px;padding:0 12px}.wide .brg{padding:0}.brg button{display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:#fff;border-radius:16px;padding:12px 4px 10px;font:inherit;cursor:pointer;color:inherit;min-width:0;transition:transform .15s,box-shadow .15s}
.brg button:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(14,20,56,.08)}.brl{width:44px;height:44px;display:flex;align-items:center;justify-content:center}.brl img{max-width:100%;max-height:100%;object-fit:contain}.brl i{width:40px;height:40px;border-radius:50%;background:#eef0f5;font-style:normal;font-weight:800;font-size:var(--fs-lg);align-items:center;justify-content:center;color:var(--brand)}
.brg b{font-size:var(--fs-xs);letter-spacing:-.2px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.brg b.lng{font-size:var(--fs-xs);font-weight:600;letter-spacing:-.3px}.wide .brg b.lng{font-size:var(--fs-md);letter-spacing:0}.brg small{font-size:var(--fs-xs);color:var(--mut);margin-top:-4px}
.wide .brg{gap:14px}.wide .brg button{padding:22px 8px 16px;gap:10px}.wide .brl{width:72px;height:60px}.wide .brg b{font-size:var(--fs-md)}.wide .brg small{font-size:var(--fs-xs)}
html.dark .brg button{background:var(--dk-surface)}html.dark .brl i{background:var(--dk-surface-2);color:var(--dk-accent)}html.dark .brl{background:#f4f5f8;border-radius:12px;padding:6px;box-sizing:border-box;width:48px;height:48px}html.dark .wide .brl{width:76px;height:64px;padding:8px}
.hfoot{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 16px;padding:26px 16px calc(110px + env(safe-area-inset-bottom,0px));font-size:var(--fs-sm)}.hfoot button,.hfoot a{border:0;background:none;padding:0;font:inherit;color:var(--brand);font-weight:600;cursor:pointer;text-decoration:none}.hfoot small{width:100%;text-align:center;color:var(--mut);margin-top:4px}html.dark .hfoot button,html.dark .hfoot a{color:var(--dk-accent)}.wide .hfoot{padding-bottom:40px}
.wrap>.qs,.wrap>.hchips,.wrap>.dlr,.wrap>.gcards,.wrap>.trust{margin-left:12px;margin-right:12px}.wide .wrap>.qs,.wide .wrap>.hchips,.wide .wrap>.dlr,.wide .wrap>.gcards,.wide .wrap>.trust{margin-left:0;margin-right:0}
.sec:has(.seca){display:flex;align-items:center;justify-content:space-between;gap:8px}.seca{border:0;background:none;color:var(--brand);font:inherit;font-size:var(--fs-sm);font-weight:700;display:flex;align-items:center;gap:4px;cursor:pointer;padding:0}html.dark .seca{color:var(--dk-accent)}
.qs{background:#fff;border-radius:20px;padding:16px;margin:14px 0 4px;box-shadow:0 2px 14px rgba(20,30,70,.07)}
.qs-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.qs-h b{font-size:var(--fs-md)}.qs-h button{border:0;background:none;color:var(--brand);font:inherit;font-weight:700;font-size:var(--fs-sm);display:flex;gap:5px;align-items:center;cursor:pointer}
.qs-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.qs-f{display:flex;flex-direction:column;gap:4px;min-width:0}.qs-f span{font-size:var(--fs-xs);font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.3px}
.qs-f select{width:100%;border:1.5px solid #e1e5ef;border-radius:12px;padding:11px 10px;font:inherit;font-size:var(--fs-sm);background:#fff;color:inherit;appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,#8a91a5 50%),linear-gradient(135deg,#8a91a5 50%,transparent 50%);background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%;background-size:5px 5px;background-repeat:no-repeat;padding-right:26px}
.qs-f select:disabled{opacity:.5}.qs-c{grid-column:1/-1;display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);font-weight:600;cursor:pointer}.qs-c input{width:18px;height:18px;accent-color:var(--brand)}
.qs-more{display:flex;align-items:center;gap:6px;margin:12px auto 0;border:0;background:none;color:var(--brand);font:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer;padding:4px 8px}.qs-more em{font-style:normal;background:var(--brand);color:#fff;border-radius:999px;font-size:var(--fs-xs);padding:1px 7px}.qs-more svg:last-child{transition:transform .2s}.qs-more svg.rot{transform:rotate(180deg)}
html.dark .qs-more{color:var(--dk-accent)}html.dark .qs-more em{background:var(--dk-accent);color:var(--ink)}
.hero .qs{margin:16px 0 0}html:not(.dark) .hero .qs{color:var(--text)}html.dark .hero .qs{color:var(--line)}.hero .qs-h b{font-size:var(--fs-md)}
.qs-go{width:100%;margin-top:14px;border:0;border-radius:14px;background:var(--brand);color:#fff;font:inherit;font-size:var(--fs-md);font-weight:800;padding:14px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}
.hchips{display:flex;flex-wrap:wrap;gap:8px}.hchips button{border:1.5px solid #e1e5ef;background:#fff;border-radius:999px;padding:8px 13px;font:inherit;font-size:var(--fs-sm);font-weight:600;color:inherit;display:flex;align-items:center;gap:6px;cursor:pointer}.hchips small{color:var(--mut);font-weight:600;font-size:var(--fs-xs)}
.dlr{display:grid;gap:12px}.dlr-c{background:#fff;border-radius:18px;padding:12px;box-shadow:0 2px 10px rgba(20,30,70,.05)}
.dlr-h{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:0 0 10px;font:inherit;color:inherit;text-align:left;cursor:pointer}.dlr-h img,.dlr-i{width:42px;height:42px;border-radius:12px;object-fit:cover;flex:none}.dlr-i{background:var(--ink);color:var(--lime);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:var(--fs-sm)}
.dlr-h>span:nth-child(2){flex:1;min-width:0}.dlr-h b{display:flex;align-items:center;gap:4px;font-size:var(--fs-md)}.dlr-h b svg{color:var(--brand)}.dlr-h small{display:block;color:var(--mut);font-size:var(--fs-xs)}.dlr-h>svg{color:var(--mut)}
.dlr-a{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.dlr-a button{border:0;background:none;padding:0;text-align:left;font:inherit;color:inherit;cursor:pointer;min-width:0}.dlr-t{display:block;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#eef1f7}.dlr-t img,.dlr-t svg{width:100%;height:100%;object-fit:cover}
.dlr-a b{display:block;font-size:var(--fs-sm);margin-top:5px}.dlr-a small{display:block;font-size:var(--fs-xs);color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gcards{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}.gcards::-webkit-scrollbar{display:none}.gcards button{flex:0 0 210px;border:0;background:#fff;border-radius:16px;padding:14px;text-align:left;font:inherit;color:inherit;cursor:pointer;box-shadow:0 2px 10px rgba(20,30,70,.05)}
.gcards .gi,.trust span{width:38px;height:38px;border-radius:11px;background:#eef2ff;color:var(--brand);display:flex;align-items:center;justify-content:center;margin-bottom:8px}.gcards b{display:block;font-size:var(--fs-sm)}.gcards small{display:block;font-size:var(--fs-xs);color:var(--mut);margin-top:3px;line-height:1.35}
.trust{display:grid;gap:10px;margin-top:6px}.trust>div{background:#fff;border-radius:16px;padding:14px;box-shadow:0 2px 10px rgba(20,30,70,.05)}.trust b{display:block;font-size:var(--fs-sm)}.trust small{display:block;font-size:var(--fs-sm);color:var(--mut);margin-top:2px}
.wide .qs-g{grid-template-columns:repeat(5,1fr)}.wide .qs-c{grid-column:auto/span 1;align-self:end;padding-bottom:10px}.wide .qs-go{width:auto;margin-left:auto;padding:13px 28px}.wide .dlr{grid-template-columns:repeat(3,1fr)}.wide .trust{grid-template-columns:repeat(3,1fr)}.wide .gcards button{flex:1 1 0}
html.dark .qs,html.dark .dlr-c,html.dark .gcards button,html.dark .trust>div{background:var(--dk-surface);box-shadow:none}html.dark .qs-f select,html.dark .hchips button{background:var(--dk-surface);border-color:#2c3142}html.dark .dlr-t{background:var(--dk-surface-2)}html.dark .gcards .gi,html.dark .trust span{background:#262c45;color:var(--dk-accent)}html.dark .qs-h button{color:var(--dk-accent)}

/* Dodirne površine najmanje 44 px (izgled isti, veće područje dodira) */
.seca{min-height:44px;margin:-12px 0;padding:0 2px 0 12px;white-space:nowrap;flex:none}
.hfoot{gap:0 4px}.hfoot button,.hfoot a{padding:12px 6px}.hfoot small{margin-top:0;font-size:var(--fs-xs)}
.hrt{width:44px;height:44px;padding:4px;background-clip:content-box;box-shadow:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18));top:6px;right:6px}
`;
