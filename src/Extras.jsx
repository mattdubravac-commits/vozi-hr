// Kalkulator kredita, statistika oglasa i administracija
import { useEffect, useState } from "react";
import { Ic } from "./icons.jsx";
import { eur } from "./data.js";

export const EXTRA_CSS = `
.loan .lrow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:4px}.loan label{display:block;font-size:12px;color:#8a90a6;font-weight:600}
.loan input,.loan select{width:100%;box-sizing:border-box;margin-top:4px;border:1.5px solid #e3e6ee;border-radius:12px;padding:10px;font:inherit;font-size:15px;background:#fff;color:inherit}
.loan .lres{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-top:12px;background:#f2f4f8;border-radius:14px;padding:12px 14px}.loan .lres b{font-size:22px;color:#2952e3}.loan .lres small{color:#8a90a6;font-size:12px;line-height:1.4;text-align:right}
.loan .lnote{font-size:11.5px;color:#8a90a6;margin-top:8px;line-height:1.4}
.oldp{text-decoration:line-through;color:#8a90a6;font-weight:600;font-size:14px;margin-left:8px}.dropb{display:inline-flex;align-items:center;gap:4px;background:#e8f8ee;color:#138a43;border-radius:8px;padding:3px 8px;font-size:12px;font-weight:800;margin-top:6px}
.card .drop{position:absolute;left:10px;bottom:10px;background:#16a34a;color:#fff;border-radius:8px;padding:3px 8px;font-size:11.5px;font-weight:800}
.st-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.st-tiles div{background:#f2f4f8;border-radius:14px;padding:12px 10px;text-align:center}.st-tiles b{display:block;font-size:22px}.st-tiles span{font-size:12px;color:#8a90a6}
.st-ch{margin-top:16px}.st-ch .ttl{display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:8px}.st-ch .ttl span{color:#8a90a6;font-weight:600}
.st-bars{position:relative;display:flex;align-items:flex-end;gap:2px;height:140px;border-bottom:1px solid #e3e6ee;padding-top:18px}
.st-bars button{flex:1;height:100%;display:flex;align-items:flex-end;border:0;background:none;padding:0;cursor:pointer;position:relative}
.st-bars i{display:block;width:100%;background:#2952e3;border-radius:4px 4px 0 0;min-height:2px}.st-bars i.z{background:#dfe3ec}
.st-bars button.on i,.st-bars button:hover i{background:#1a3bb8}.st-bars em{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);background:#0e1438;color:#fff;font-style:normal;font-size:11.5px;font-weight:700;padding:3px 7px;border-radius:7px;white-space:nowrap;pointer-events:none;z-index:2}
.st-ax{display:flex;justify-content:space-between;font-size:11px;color:#8a90a6;margin-top:5px}
.st-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:10px}.st-tbl td{padding:6px 2px;border-bottom:1px solid #eef0f5}.st-tbl td:last-child{text-align:right;font-weight:700}
.adm .tabs2{display:flex;gap:8px;margin:12px 0}.adm .tabs2 button{flex:1;border:1.5px solid #e3e6ee;background:#fff;border-radius:12px;padding:10px;font:inherit;font-weight:700;cursor:pointer;color:inherit}.adm .tabs2 button.on{background:#0e1438;color:#fff;border-color:#0e1438}
.adm .kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.adm .kpi div{background:#fff;border-radius:14px;padding:12px 8px;text-align:center}.adm .kpi b{display:block;font-size:20px}.adm .kpi span{font-size:11.5px;color:#8a90a6}
.adm .ain{width:100%;box-sizing:border-box;border:1.5px solid #e3e6ee;border-radius:12px;padding:11px 12px;font:inherit;font-size:15px;margin-bottom:10px;background:#fff;color:inherit}
.adm .arow{display:flex;gap:10px;align-items:center;background:#fff;border-radius:14px;padding:10px;margin-bottom:8px}.adm .arow .at{width:58px;height:44px;border-radius:10px;overflow:hidden;background:#eef0f5;flex:none;display:flex;align-items:center;justify-content:center}.adm .arow .at img{width:100%;height:100%;object-fit:cover}
.adm .arow .ax{flex:1;min-width:0}.adm .arow .ax b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.adm .arow .ax small{display:block;color:#8a90a6;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.adm .arow .ab{display:flex;gap:6px;flex:none}.adm .arow .ab button{border:0;border-radius:10px;padding:8px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;background:#eef0f5;color:#1a1a2e}.adm .arow .ab button.red{background:#fde8e8;color:#c62828}.adm .arow .ab button.grn{background:#e8f8ee;color:#138a43}
.adm .tag{display:inline-block;font-size:10.5px;font-weight:800;border-radius:6px;padding:1px 6px;margin-left:6px;vertical-align:middle;background:#fde8e8;color:#c62828}.adm .tag.b{background:#e7ecfd;color:#2952e3}.adm .tag.g{background:#eef0f5;color:#6b7280}
.blk{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center;padding:14px;color:#8a90a6;font-size:14px}.blk button{border:0;background:none;color:#2952e3;font:inherit;font-weight:700;cursor:pointer}
.cmenu{position:absolute;right:10px;top:54px;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:6px;z-index:30;min-width:200px}.cmenu button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:11px 12px;border-radius:10px;font:inherit;font-size:14.5px;cursor:pointer;color:#1a1a2e;text-align:left}.cmenu button:hover{background:#f2f4f8}.cmenu button.red{color:#c62828}
html.dark .loan input,html.dark .loan select,html.dark .adm .ain,html.dark .adm .tabs2 button{background:#1c1f2b;border-color:#2c3040;color:#e8eaf0}html.dark .loan .lres,html.dark .st-tiles div{background:#1c1f2b}html.dark .loan .lres b{color:#d4f53c}
html.dark .st-bars i{background:#d4f53c}html.dark .st-bars i.z{background:#2c3040}html.dark .st-bars button.on i,html.dark .st-bars button:hover i{background:#eaff7a}html.dark .st-bars em{background:#e8eaf0;color:#12141c}html.dark .st-bars{border-color:#2c3040}html.dark .st-tbl td{border-color:#2c3040}
html.dark .adm .kpi div,html.dark .adm .arow{background:#1c1f2b}html.dark .adm .arow .at{background:#2c3040}html.dark .adm .arow .ab button{background:#2c3040;color:#e8eaf0}html.dark .adm .arow .ab button.red{background:#3a1d22;color:#ff8a8a}html.dark .adm .arow .ab button.grn{background:#173322;color:#6ee7a0}html.dark .adm .tabs2 button.on{background:#d4f53c;color:#0e1438;border-color:#d4f53c}
html.dark .cmenu{background:#1c1f2b}html.dark .cmenu button{color:#e8eaf0}html.dark .cmenu button:hover{background:#2c3040}html.dark .cmenu button.red{color:#ff8a8a}html.dark .dropb{background:#173322;color:#6ee7a0}
`;

// ===== 8. Kalkulator kredita / leasinga =====
export function LoanCalc({ price }) {
  const [dp, setDp] = useState(20), [mo, setMo] = useState(60), [ir, setIr] = useState(6.5);
  const P = Math.max(0, price * (1 - dp / 100)), r = ir / 100 / 12;
  const rate = !P ? 0 : r ? (P * r) / (1 - Math.pow(1 + r, -mo)) : P / mo;
  const total = rate * mo + price * dp / 100;
  return <div className="box loan"><div className="bt">Izračun rate kredita</div>
    <div className="lrow">
      <label>Učešće<select value={dp} onChange={e => setDp(+e.target.value)}>{[0, 10, 20, 30, 40, 50].map(x => <option key={x} value={x}>{x} %</option>)}</select></label>
      <label>Rok otplate<select value={mo} onChange={e => setMo(+e.target.value)}>{[12, 24, 36, 48, 60, 72, 84].map(x => <option key={x} value={x}>{x} mj.</option>)}</select></label>
      <label>Kamata<input type="number" inputMode="decimal" min="0" max="30" step="0.1" value={ir} onChange={e => setIr(Math.min(30, Math.max(0, +e.target.value || 0)))} /></label>
    </div>
    <div className="lres"><span><small style={{ display: "block", textAlign: "left" }}>Mjesečna rata</small><b>{eur(Math.round(rate))}</b></span><small>Učešće {eur(Math.round(price * dp / 100))}<br />Ukupno {eur(Math.round(total))}</small></div>
    <div className="lnote">Okvirni izračun uz fiksnu godišnju kamatu u %. Točnu ponudu daje banka ili leasing kuća.</div>
  </div>;
}

// ===== 10. Statistika oglasa =====
const dshort = d => { const x = new Date(d); return x.getDate() + "." + (x.getMonth() + 1) + "."; };
export function Stats({ ad, load }) {
  const [s, setS] = useState(null), [err, setErr] = useState(""), [sel, setSel] = useState(null), [tbl, setTbl] = useState(false);
  useEffect(() => { load(ad.id).then(setS).catch(e => setErr(e.message)); }, [ad.id]);
  if (err) return <div className="note">{err}</div>;
  if (!s) return <div className="cm" style={{ padding: 20, textAlign: "center" }}>Učitavanje…</div>;
  const days = s.days || [], max = Math.max(1, ...days.map(d => d.n)), last7 = days.slice(-7).reduce((t, d) => t + d.n, 0);
  return <div>
    <div className="st-tiles"><div><b>{s.views}</b><span>pregleda ukupno</span></div><div><b>{s.favs}</b><span>u favoritima</span></div><div><b>{s.convs}</b><span>{s.convs === 1 ? "razgovor" : "razgovora"}</span></div></div>
    <div className="st-ch"><div className="ttl">Pregledi po danima <span>zadnjih 7 dana: {last7}</span></div>
      <div className="st-bars" role="img" aria-label={"Pregledi zadnjih 30 dana, najviše " + max + " u danu"} onMouseLeave={() => setSel(null)}>
        {days.map((d, k) => <button key={d.d} className={sel === k ? "on" : ""} onMouseEnter={() => setSel(k)} onClick={() => setSel(sel === k ? null : k)} aria-label={dshort(d.d) + ": " + d.n}>
          <i className={d.n ? "" : "z"} style={{ height: (d.n / max) * 100 + "%" }} />{sel === k && <em>{dshort(d.d)} · {d.n} {d.n === 1 ? "pregled" : "pregleda"}</em>}</button>)}
      </div>
      <div className="st-ax"><span>{days[0] && dshort(days[0].d)}</span><span>danas</span></div>
      <button className="lnk" style={{ marginTop: 8 }} onClick={() => setTbl(!tbl)}>{tbl ? "Sakrij tablicu" : "Prikaži kao tablicu"}</button>
      {tbl && <table className="st-tbl"><tbody>{[...days].reverse().filter(d => d.n).map(d => <tr key={d.d}><td>{dshort(d.d)}</td><td>{d.n}</td></tr>)}{!days.some(d => d.n) && <tr><td>Još nema pregleda</td><td /></tr>}</tbody></table>}
    </div>
    <div className="cm" style={{ marginTop: 12, fontSize: 12.5 }}>Pregledi po danima bilježe se od uvođenja statistike. Tvoji pregledi se ne broje.</div>
  </div>;
}

// ===== 2. Administracija =====
export function Admin({ ads, api, thumb, go, title }) {
  const [tab, setTab] = useState("ads"), [q, setQ] = useState(""), [users, setUsers] = useState(null), [err, setErr] = useState("");
  const loadU = () => api.users().then(setUsers).catch(e => setErr(e.message));
  useEffect(() => { loadU(); }, []);
  const t = q.trim().toLowerCase();
  const name = id => users?.find(u => u.id === id);
  const al = ads.filter(a => !t || `${a.make} ${a.model} ${a.city} ${a.ownerName} ${name(a.owner)?.email || ""}`.toLowerCase().includes(t));
  const ul = (users || []).filter(u => !t || `${u.name} ${u.email}`.toLowerCase().includes(t));
  const ban = async (u, on) => { if (on && !window.confirm(`Blokirati korisnika ${u.name}? Njegovi oglasi postaju skriveni, a ne može objavljivati ni slati poruke.`)) return; await api.ban(u.id, on); loadU(); };
  return <div className="wrap adm" style={{ paddingTop: 12, paddingBottom: 30 }}>
    {err && <div className="note">{err}</div>}
    <div className="kpi"><div><b>{users ? users.length : "–"}</b><span>korisnika</span></div><div><b>{ads.filter(a => !a.sold && !a.expired).length}</b><span>aktivnih</span></div><div><b>{ads.filter(a => a.expired).length}</b><span>isteklih</span></div><div><b>{users ? users.filter(u => u.banned).length : "–"}</b><span>blokiranih</span></div></div>
    <div className="tabs2"><button className={tab === "ads" ? "on" : ""} onClick={() => setTab("ads")}>Oglasi ({ads.length})</button><button className={tab === "users" ? "on" : ""} onClick={() => setTab("users")}>Korisnici ({users ? users.length : "…"})</button></div>
    <input className="ain" placeholder={tab === "ads" ? "Traži oglas, prodavača, email…" : "Traži ime ili email…"} value={q} onChange={e => setQ(e.target.value)} />
    {tab === "ads" ? al.map(a => <div key={a.id} className="arow"><span className="at" onClick={() => go("ad", a.id)}>{thumb(a)}</span>
      <span className="ax" onClick={() => go("ad", a.id)} style={{ cursor: "pointer" }}><b>{title(a)}{a.sold && <span className="tag g">PRODANO</span>}{a.expired && <span className="tag g">ISTEKAO</span>}{name(a.owner)?.banned && <span className="tag">BLOKIRAN</span>}</b><small>{eur(a.price)} · {a.ownerName || "?"} · {name(a.owner)?.email || ""}</small></span>
      <span className="ab"><button className="red" onClick={() => api.delAd(a)}><Ic n="trash" s={15} /></button></span></div>)
      : ul.map(u => <div key={u.id} className="arow"><span className="ax"><b>{u.name}{u.admin && <span className="tag b">ADMIN</span>}{u.banned && <span className="tag">BLOKIRAN</span>}</b><small>{u.email} · {u.ads} {u.ads === 1 ? "oglas" : "oglasa"} · od {new Date(u.created_at).toLocaleDateString("hr-HR")}</small></span>
        <span className="ab">{u.ads > 0 && <button onClick={() => go("prodavac", u.id)}>Oglasi</button>}{!u.admin && (u.banned ? <button className="grn" onClick={() => ban(u, false)}>Odblokiraj</button> : <button className="red" onClick={() => ban(u, true)}>Blokiraj</button>)}</span></div>)}
    {tab === "ads" && !al.length && <div className="cm" style={{ textAlign: "center", padding: 20 }}>Nema oglasa.</div>}
  </div>;
}
