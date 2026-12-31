// Traka za pretragu s prijedlozima dok korisnik tipka: marke, modeli i gradovi s brojem oglasa.
import { useMemo, useState } from "react";
import { Ic } from "./icons.jsx";
import { MAKES, startsWord, fold } from "./data.js";
import { logoOf } from "./Home.jsx";

const MAXS = 7;

// Svi mogući prijedlozi iz aktivnih oglasa (+ marke iz kataloga bez oglasa)
function useIndex(ads) {
  return useMemo(() => {
    const m = new Map(), add = (key, o) => { const x = m.get(key); if (x) { x.n++; x.cats[o.cat] = (x.cats[o.cat] || 0) + 1; } else m.set(key, { ...o, n: 1, cats: { [o.cat]: 1 } }); };
    for (const a of ads) {
      if (a.make) add("m|" + a.make, { t: "make", make: a.make, label: a.make, cat: a.cat });
      if (a.make && a.model) add("o|" + a.make + "|" + a.model, { t: "model", make: a.make, model: a.model, label: `${a.make} ${a.model}`, cat: a.cat });
      if (a.city) add("c|" + a.city, { t: "city", city: a.city, label: a.city, cat: a.cat });
    }
    const l = [...m.values()].map(x => ({ ...x, cat: +Object.entries(x.cats).sort((p, q) => q[1] - p[1])[0][0] }));
    for (const mk of MAKES) if (!m.has("m|" + mk)) l.push({ t: "make", make: mk, label: mk, cat: 1, n: 0 });
    return l;
  }, [ads]);
}

export function suggest(index, q) {
  const t = q.trim();
  if (!t) return [];
  const rank = { make: 0, model: 1, city: 2 }, f = fold(t);
  return index.filter(x => startsWord(x.label, t))
    .sort((a, b) => (fold(b.label).startsWith(f) - fold(a.label).startsWith(f)) || (!!b.n - !!a.n) || (rank[a.t] - rank[b.t]) || (b.n - a.n) || a.label.localeCompare(b.label, "hr"))
    .slice(0, MAXS);
}

export function SearchBox({ q, setQ, ads, onPick, onEnter, className = "srch", autoFocus }) {
  const index = useIndex(ads);
  const [open, setOpen] = useState(false), [hi, setHi] = useState(-1);
  const list = open ? suggest(index, q) : [];
  const pick = s => { setOpen(false); setHi(-1); onPick(s); };
  const key = e => {
    if (e.key === "ArrowDown" && list.length) { e.preventDefault(); setHi(h => (h + 1) % list.length); }
    else if (e.key === "ArrowUp" && list.length) { e.preventDefault(); setHi(h => (h <= 0 ? list.length : h) - 1); }
    else if (e.key === "Escape") { setOpen(false); setHi(-1); }
    else if (e.key === "Enter") { if (hi >= 0 && list[hi]) { e.preventDefault(); pick(list[hi]); } else { setOpen(false); e.target.blur(); onEnter?.(); } }
  };
  return <div className={className + " sgw"}>
    <Ic n="search" s={18} />
    <input className="in" placeholder="Marka, model, grad…" value={q} autoFocus={autoFocus} enterKeyHint="search" autoComplete="off" role="combobox" aria-expanded={list.length > 0} aria-controls="sg-list" aria-autocomplete="list" aria-activedescendant={hi >= 0 ? "sg-" + hi : undefined}
      onChange={e => { setQ(e.target.value); setOpen(true); setHi(-1); }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={key} />
    {q && <button className="sclr" aria-label="Obriši" onMouseDown={e => e.preventDefault()} onClick={() => { setQ(""); setOpen(false); }}><Ic n="x" s={16} /></button>}
    {list.length > 0 && <ul className="sgl" id="sg-list" role="listbox">{list.map((s, i) => <li key={s.t + s.label} id={"sg-" + i} role="option" aria-selected={i === hi} className={i === hi ? "on" : ""} onMouseDown={e => e.preventDefault()} onClick={() => pick(s)}>
      <span className="sgi">{s.t === "city" ? <Ic n="pin" s={17} /> : logoOf(s.make) ? <img src={logoOf(s.make)} alt="" /> : <Ic n={s.t === "model" ? "car" : "tag"} s={17} />}</span>
      <span className="sgt"><b>{s.label}</b><small>{s.t === "make" ? "Marka" : s.t === "model" ? "Model" : "Grad"}</small></span>
      {s.n > 0 && <em>{s.n.toLocaleString("hr-HR")}</em>}</li>)}</ul>}
  </div>;
}

export const SUGGEST_CSS = `
.sgw{position:relative}.sgl{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:60;margin:0;padding:6px;list-style:none;background:#fff;border-radius:16px;box-shadow:0 12px 32px rgba(14,20,56,.18);color:var(--text);max-height:60vh;overflow:auto}
.sgl li{display:flex;align-items:center;gap:12px;padding:9px 10px;border-radius:12px;cursor:pointer;min-height:44px;box-sizing:border-box}.sgl li.on,.sgl li:hover{background:#eef1fb}
.sgl svg{position:static!important;transform:none!important;left:auto!important;top:auto!important}
.sgi{width:34px;height:28px;display:flex;align-items:center;justify-content:center;flex:none;color:var(--brand)}.sgi img{max-width:100%;max-height:100%;object-fit:contain}
.sgt{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}.sgt b{font-size:var(--fs-md);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sgt small{font-size:var(--fs-xs);color:#7a8194}
.sgl em{font-style:normal;font-size:var(--fs-xs);font-weight:700;color:#5d6478;background:var(--bg);border-radius:10px;padding:2px 8px}
html.dark .sgl{background:var(--dk-surface);color:#e6e8f0;box-shadow:0 12px 32px rgba(0,0,0,.5)}html.dark .sgl li.on,html.dark .sgl li:hover{background:var(--dk-surface-2)}html.dark .sgi{color:var(--dk-accent)}html.dark .sgi img{background:#f4f5f8;border-radius:6px;padding:2px}html.dark .sgt small{color:#8b92a6}html.dark .sgl em{background:var(--dk-surface-2);color:#c3c8d6}
`;
