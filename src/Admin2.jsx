// Administracija: nadzorna ploča, provjera oglasa, sumnjivi oglasi, detalji korisnika, autokuće na čekanju, dnevnik
import { useEffect, useMemo, useState } from "react";
import { Ic } from "./icons.jsx";
import { eur, fold, matches } from "./data.js";

const DAY = 864e5;
const dshort = d => { const x = new Date(d); return x.getDate() + "." + (x.getMonth() + 1) + "."; };
const dfull = t => new Date(t).toLocaleDateString("hr-HR");
const dtime = t => new Date(t).toLocaleString("hr-HR", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? `prije ${Math.max(1, m)} min` : m < 1440 ? `prije ${Math.round(m / 60)} h` : `prije ${Math.round(m / 1440)} d`; };

// Razlozi uklanjanja oglasa (vlasnik vidi odabrani razlog)
export const HIDE_REASONS = ["Lažni ili prijevarni oglas", "Netočni podaci ili fotografije", "Dupli oglas", "Vozilo je već prodano", "Neprimjeren ili zabranjen sadržaj", "Kontakt podaci u fotografijama ili opisu nisu ispravni"];

// ===== Automatsko označavanje sumnjivih oglasa (samo upozorenje administratoru) =====
const WORDS = [[/kapar/i, "Spominje kaparu"], [/(uplat\w*|plaćanj\w*|platit\w*)\s+(unaprijed|prije\s+(preuzimanja|pregleda|dolaska))/i, "Traži uplatu unaprijed"], [/western\s*union|moneygram|paysafe|bitcoin|kripto/i, "Neuobičajen način plaćanja"],
  [/(nalazi|vozilo je|auto je)\s+(se\s+)?u\s+(inozemstvu|njemačkoj|austriji|italiji|engleskoj|uk)\b|dostav\w*\s+(kurirom|nakon\s+uplate)/i, "Vozilo „u inozemstvu” ili dostava nakon uplate"]];
const digits = p => String(p || "").replace(/\D/g, "").slice(-9);
const norm = s => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
export function suspicion(ads) {
  const out = {}, add = (id, t) => { const l = (out[id] = out[id] || []); if (!l.includes(t)) l.push(t); };
  const act = ads.filter(a => !a.hidden && !a.sold && !a.expired);
  const byPhone = {}, byDesc = {}, bySame = {};
  act.forEach(a => {
    const p = digits(a.phone); if (p.length >= 8) (byPhone[p] = byPhone[p] || new Set()).add(a.owner);
    const d = norm(a.desc); if (d.length >= 60) (byDesc[d] = byDesc[d] || []).push(a);
    const k = [a.owner, norm(a.make), norm(a.model), a.year, a.km].join("|"); (bySame[k] = bySame[k] || []).push(a);
  });
  act.forEach(a => {
    // Cijena znatno ispod sličnih oglasa (ista marka i model, godište ±2, barem 3 usporediva oglasa)
    const sim = act.filter(b => b.id !== a.id && b.cat === a.cat && norm(b.make) === norm(a.make) && norm(b.model) === norm(a.model) && Math.abs(b.year - a.year) <= 2 && b.price > 0).map(b => b.price).sort((x, y) => x - y);
    if (sim.length >= 3 && a.price > 0) { const med = sim[Math.floor(sim.length / 2)]; if (a.price < med * 0.55) add(a.id, `Cijena ${Math.round((1 - a.price / med) * 100)} % ispod sličnih (${eur(med)})`); }
    if (a.cat === 1 && a.price > 0 && a.price < 500 && a.year >= 2012) add(a.id, "Neobično niska cijena");
    const p = digits(a.phone); if (p.length >= 8 && byPhone[p]?.size > 1) add(a.id, "Isti telefon kao kod drugog korisnika");
    const ph = String(a.phone || "").replace(/[\s/-]/g, ""); if (ph && !/^(\+?385|0)/.test(ph)) add(a.id, "Strani broj telefona");
    const d = norm(a.desc); if (d.length >= 60 && byDesc[d].some(b => b.owner !== a.owner)) add(a.id, "Isti opis kao u oglasu drugog korisnika");
    if (bySame[[a.owner, norm(a.make), norm(a.model), a.year, a.km].join("|")].length > 1) add(a.id, "Mogući dupli oglas");
    WORDS.forEach(([re, t]) => re.test(a.desc) && add(a.id, t));
  });
  return out;
}

const Flags = ({ l }) => l?.length ? <div className="sflg">{l.map(x => <span key={x}><Ic n="flag" s={12} />{x}</span>)}</div> : null;

// ===== Nadzorna ploča =====
export function Dashboard({ ads, users, reps, profs, flags, api, go, title, setTab }) {
  const [st, setSt] = useState(null), [err, setErr] = useState(""), [sel, setSel] = useState({});
  useEffect(() => { api.stats().then(setSt).catch(e => setErr(e.message)); }, []);
  const queue = ads.filter(a => !a.reviewed && !a.hidden).length, open = (reps || []).filter(r => r.status === "open").length;
  const pend = Object.values(profs).filter(p => p.bizReq && !p.biz_ok).length, sus = Object.keys(flags).length;
  const soon = ads.filter(a => !a.hidden && ((a.featured && a.featuredUntil - Date.now() < 3 * DAY) || (a.showcase && a.showcaseUntil - Date.now() < 3 * DAY)))
    .sort((x, y) => Math.min(x.featured ? x.featuredUntil : 9e15, x.showcase ? x.showcaseUntil : 9e15) - Math.min(y.featured ? y.featuredUntil : 9e15, y.showcase ? y.showcaseUntil : 9e15));
  const todo = [[queue, "Novi oglasi na provjeri", "rev", "eye"], [open, "Otvorene prijave", "reps", "flag"], [pend, "Autokuće na čekanju", "users", "shop"], [sus, "Oglasi s upozorenjem", "rev", "shield"]];
  const chart = (k, i, label) => { const s = st.series || [], max = Math.max(1, ...s.map(x => x[i])), tot = s.reduce((t, x) => t + x[i], 0);
    return <div className="st-ch"><div className="ttl">{label} <span>{tot} u 30 dana</span></div>
      <div className="st-bars" role="img" aria-label={label + " zadnjih 30 dana"} onMouseLeave={() => setSel({})}>{s.map((x, j) => <button key={x[0]} className={sel[k] === j ? "on" : ""} onMouseEnter={() => setSel({ [k]: j })} onClick={() => setSel(sel[k] === j ? {} : { [k]: j })} aria-label={dshort(x[0]) + ": " + x[i]}><i className={x[i] ? "" : "z"} style={{ height: (x[i] / max) * 100 + "%" }} />{sel[k] === j && <em>{dshort(x[0])} · {x[i]}</em>}</button>)}</div>
      <div className="st-ax"><span>{s[0] && dshort(s[0][0])}</span><span>danas</span></div></div>; };
  return <>
    <div className="kpi"><div><b>{users ? users.length : "–"}</b><span>korisnika</span></div><div><b>{ads.filter(a => !a.sold && !a.expired && !a.hidden).length}</b><span>aktivnih oglasa</span></div><div><b>{ads.filter(a => a.expired).length}</b><span>isteklih</span></div><div><b>{users ? users.filter(u => u.banned).length : "–"}</b><span>blokiranih</span></div></div>
    {todo.some(t => t[0] > 0) ? <div className="box todo"><div className="bt">Treba tvoju pažnju</div>{todo.filter(t => t[0] > 0).map(([n, l, t, ic]) => <button key={l} onClick={() => setTab(t)}><span className="si2"><Ic n={ic} s={17} /></span><span className="sx">{l}</span><b>{n}</b><Ic n="back" s={16} /></button>)}</div>
      : <div className="box todo ok"><Ic n="check" s={18} w={3} />Sve je riješeno – nema novih oglasa, prijava ni zahtjeva.</div>}
    {err ? <div className="note">{err}</div> : !st ? <div className="cm" style={{ textAlign: "center", padding: 20 }}>Učitavanje…</div> : <div className="box vis">
      <div className="dst"><span /><b>Danas</b><b>7 dana</b><b>30 dana</b>
        {[["Novi oglasi", st.ads], ["Novi korisnici", st.users], ["Poruke", st.msgs]].map(([l, v]) => <div key={l} style={{ display: "contents" }}><span>{l}</span><i>{v.d}</i><i>{v.w}</i><i>{v.m}</i></div>)}</div>
      {chart("a", 1, "Novi oglasi po danima")}{chart("u", 2, "Novi korisnici po danima")}</div>}
    <div className="box"><div className="bt">Isticanja koja završavaju u 3 dana</div>
      {soon.length ? soon.map(a => { const fe = a.featured && a.featuredUntil - Date.now() < 3 * DAY, sh = a.showcase && a.showcaseUntil - Date.now() < 3 * DAY;
        return <div key={a.id} className="arow soon"><span className="ax" onClick={() => go("ad", a.id)} style={{ cursor: "pointer" }}><b>{title(a)} {a.year}</b>
          <small>{sh && `Na naslovnici do ${dfull(a.showcaseUntil)}`}{sh && fe && " · "}{fe && !sh && `Istaknut do ${dfull(a.featuredUntil)}`} · {a.ownerName}{a.phone && <> · <a href={"tel:" + String(a.phone).replace(/[^\d+]/g, "")} onClick={e => e.stopPropagation()}>{a.phone}</a></>}</small></span>
          <span className="ab"><button className="grn" onClick={() => go("admin", "uplata~" + a.id)}>Produženje</button></span></div>; })
        : <div className="cm">Nijedno plaćeno isticanje ne završava uskoro.</div>}</div>
  </>;
}

// ===== Provjera novih oglasa i sumnjivi oglasi =====
export function Review({ ads, flags, api, go, title, thumb }) {
  const [ok, setOk] = useState(() => { try { return JSON.parse(localStorage.getItem("vozi_sus_ok") || "[]"); } catch { return []; } }), [busy, setBusy] = useState(false);
  const queue = ads.filter(a => !a.reviewed && !a.hidden).sort((x, y) => y.created - x.created);
  const sus = ads.filter(a => a.reviewed && !a.hidden && flags[a.id] && !ok.includes(a.id + ":" + flags[a.id].join())).sort((x, y) => y.created - x.created);
  const clean = queue.filter(a => !flags[a.id]);
  const dismiss = a => { const n = [...ok, a.id + ":" + flags[a.id].join()].slice(-500); setOk(n); localStorage.setItem("vozi_sus_ok", JSON.stringify(n)); };
  const allOk = async () => { if (!window.confirm(`Označiti ${clean.length} ${clean.length === 1 ? "oglas" : "oglasa"} bez upozorenja kao provjerene?`)) return; setBusy(true); try { for (const a of clean) await api.review(a, true); } finally { setBusy(false); } };
  const card = (a, extra) => <div key={a.id} className={"rvw" + (flags[a.id] ? " bad" : "")}>
    <div className="rvt" onClick={() => go("ad", a.id)}><span className="at">{thumb(a)}</span><span className="ax"><b>{title(a)} {a.year}</b><small>{eur(a.price)} · {a.km.toLocaleString("hr-HR")} km · {a.city}</small><small>{a.ownerName} · {ago(a.created)} · {a.photos.length} {[2, 3, 4].includes(a.photos.length % 10) && ![12, 13, 14].includes(a.photos.length % 100) ? "fotografije" : "fotografija"}</small></span></div>
    <Flags l={flags[a.id]} />
    <div className="ab">{extra}<button className="red" onClick={() => api.hide(a)}><Ic n="eyeoff" s={15} />Ukloni</button></div></div>;
  return <div className="apad">
    <div className="payl-h"><b>Novi oglasi na provjeri ({queue.length})</b>{clean.length > 1 && <button className="lnk" disabled={busy} onClick={allOk}>{busy ? "Spremam…" : `U redu za sve bez upozorenja (${clean.length})`}</button>}</div>
    <div className="cm" style={{ marginBottom: 10 }}>Novi i izmijenjeni oglasi čekaju ovdje dok ih ne pregledaš. Kupci ih vide i prije provjere.</div>
    {queue.length ? queue.map(a => card(a, <button className="grn" onClick={() => api.review(a, true)}><Ic n="check" s={15} w={3} />U redu</button>))
      : <div className="cm" style={{ textAlign: "center", padding: 16 }}>Nema novih oglasa za provjeru. 👍</div>}
    <div className="payl-h" style={{ marginTop: 22 }}><b>Aktivni oglasi s upozorenjem ({sus.length})</b></div>
    <div className="cm" style={{ marginBottom: 10 }}>Upozorenja su samo pomoć: sustav ih računa iz cijene, telefona, opisa i riječi u opisu. Provjeri oglas prije uklanjanja.</div>
    {sus.length ? sus.map(a => card(a, <button onClick={() => dismiss(a)}>Zanemari</button>)) : <div className="cm" style={{ textAlign: "center", padding: 16 }}>Nema oglasa s upozorenjem.</div>}
  </div>;
}

// ===== Autokuće na čekanju =====
export function PendingDealers({ profs, users, ads, api, go }) {
  const l = Object.values(profs).filter(p => p.bizReq && !p.biz_ok);
  if (!l.length) return null;
  return <div className="box pend"><div className="bt">Autokuće na čekanju ({l.length})</div>
    <div className="cm" style={{ marginBottom: 8 }}>Oznaku „Autokuća” i mjesto među autokućama dobivaju tek kad ih odobriš.</div>
    {l.map(p => { const u = users?.find(x => x.id === p.id), n = ads.filter(a => a.owner === p.id && !a.hidden).length;
      return <div key={p.id} className="arow"><span className="ax" onClick={() => go("admin", "k~" + p.id)} style={{ cursor: "pointer" }}><b>{p.company || "(bez naziva)"}</b>
        <small>{u ? `${u.name} · ${u.email}` : "korisnik"} · {n} {n === 1 ? "oglas" : "oglasa"}{p.address && ` · ${p.address}`}{p.web && ` · ${p.web}`}</small></span>
        <span className="ab"><button className="grn" onClick={() => api.biz(p.id, true)}>Odobri</button><button className="red" onClick={() => { if (window.confirm(`Odbiti zahtjev „${p.company || ""}”? Poslovni račun se isključuje, a korisnik ostaje privatni prodavač.`)) api.biz(p.id, false); }}>Odbij</button></span></div>; })}
  </div>;
}

// ===== Detalji korisnika =====
export function UserDetail({ uid, users, ads, reps, profs, api, go, title, thumb, back, ban }) {
  const [pays, setPays] = useState(null);
  useEffect(() => { api.payments().then(setPays).catch(() => setPays([])); }, []);
  const u = users?.find(x => x.id === uid), p = profs[uid];
  if (!users) return <div className="cm" style={{ textAlign: "center", padding: 20 }}>Učitavanje…</div>;
  if (!u) return <div className="empty">Korisnik nije pronađen.<br /><button className="lnk" onClick={back}>Natrag</button></div>;
  const mine = ads.filter(a => a.owner === uid).sort((x, y) => y.created - x.created);
  const against = (reps || []).filter(r => r.reported_user === uid || mine.some(a => a.id === r.ad_id)), sent = (reps || []).filter(r => r.reporter === uid);
  const up = (pays || []).filter(x => x.user_id === uid), sum = up.filter(x => !x.storno).reduce((t, x) => t + +x.amount, 0);
  const st = a => a.hidden ? "UKLONJEN" : a.sold ? "PRODANO" : a.expired ? "ISTEKAO" : !a.reviewed ? "NA PROVJERI" : "AKTIVAN";
  return <div className="ud">
    <button className="lnk" style={{ margin: "0 0 10px", display: "flex", gap: 4, alignItems: "center" }} onClick={back}><span style={{ display: "flex" }}><Ic n="back" s={16} /></span>Natrag</button>
    <div className="box"><div className="udh"><span className="av big">{(p?.biz && p.company || u.name || "?")[0].toUpperCase()}</span><span><b>{u.name}{u.admin && <span className="tag b">ADMIN</span>}{u.banned && <span className="tag">BLOKIRAN</span>}{p?.biz && <span className="tag b">AUTOKUĆA</span>}{p?.bizReq && !p.biz_ok && <span className="tag g">AUTOKUĆA NA ČEKANJU</span>}</b><small>{u.email}</small></span></div>
      <div className="udl"><div><span>Registriran</span><b>{dfull(u.created_at)}</b></div><div><span>Zadnja prijava</span><b>{u.last_sign_in ? dtime(u.last_sign_in) : "–"}</b></div><div><span>Telefon</span><b>{p?.phone_verified ? "potvrđen" : "nije potvrđen"}</b></div><div><span>Uplate</span><b>{eur(sum)}</b></div>
        {p?.bizReq && <><div><span>Tvrtka</span><b>{p.company || "–"}</b></div>{p.address && <div><span>Adresa</span><b>{p.address}</b></div>}{p.web && <div><span>Web</span><b>{p.web}</b></div>}</>}</div>
      <div className="ab udb">{p?.bizReq && !p.biz_ok && <><button className="grn" onClick={() => api.biz(uid, true)}>Odobri autokuću</button><button className="red" onClick={() => api.biz(uid, false)}>Odbij autokuću</button></>}
        <button className={p?.phone_verified ? "grn" : ""} onClick={() => api.verify(uid, !p?.phone_verified)}><Ic n="badge" s={15} />{p?.phone_verified ? "Telefon potvrđen" : "Potvrdi telefon"}</button>
        {mine.length > 0 && <button onClick={() => go("prodavac", uid)}>Stranica prodavača</button>}
        {!u.admin && (u.banned ? <button className="grn" onClick={() => ban(u, false)}>Odblokiraj</button> : <button className="red" onClick={() => ban(u, true)}>Blokiraj</button>)}</div></div>
    <div className="payl-h"><b>Oglasi ({mine.length})</b></div>
    {mine.length ? mine.map(a => <div key={a.id} className="arow"><span className="at" onClick={() => go("ad", a.id)}>{thumb(a)}</span><span className="ax" onClick={() => go("ad", a.id)} style={{ cursor: "pointer" }}><b>{title(a)} {a.year}<span className={"tag" + (st(a) === "AKTIVAN" ? " b" : st(a) === "UKLONJEN" ? "" : " g")}>{st(a)}</span></b><small>{eur(a.price)} · {dfull(a.created)}{a.hidden && a.hiddenReason && ` · ${a.hiddenReason}`}</small></span></div>) : <div className="cm">Nema oglasa.</div>}
    <div className="payl-h"><b>Prijave protiv korisnika ({against.length})</b></div>
    {against.length ? against.map(r => <div key={r.id} className={"rpt" + (r.status === "done" ? " done" : "")}><div className="rh2"><span>{dtime(r.created_at)}</span><span>{r.status === "done" ? "RIJEŠENO" : "NOVO"}</span></div><b>{r.reason}</b>{r.note && <p>{r.note}</p>}</div>) : <div className="cm">Nema prijava.</div>}
    {sent.length > 0 && <div className="cm" style={{ marginTop: 8 }}>Korisnik je poslao {sent.length} {sent.length === 1 ? "prijavu" : "prijava"}.</div>}
    <div className="payl-h"><b>Uplate ({up.length})</b></div>
    {pays === null ? <div className="cm">Učitavanje…</div> : up.length ? up.map(x => <div key={x.id} className={"arow payr" + (x.storno ? " st" : "")}><span className="ax"><b>{eur(+x.amount)} · {x.ad_title || x.product}{x.storno && <span className="tag">STORNO</span>}</b><small>{dfull(x.paid_on)}{x.note && ` · ${x.note}`}</small></span></div>) : <div className="cm">Nema uplata.</div>}
  </div>;
}

// ===== Dnevnik radnji administratora =====
export function AdminLog({ load, users, ads, go }) {
  const [l, setL] = useState(null), [q, setQ] = useState(""), [err, setErr] = useState("");
  useEffect(() => { load().then(setL).catch(e => { setErr(e.message); setL([]); }); }, []);
  const name = id => users?.find(u => u.id === id)?.name || "administrator";
  const t = fold(q.trim());
  const fl = useMemo(() => (l || []).filter(x => !t || matches(`${x.action} ${x.target_label} ${x.details} ${name(x.admin)}`, q)), [l, t, users]);
  const open = x => x.target_type === "ad" && ads.some(a => a.id === x.target_id) ? go("ad", x.target_id) : x.target_type === "user" && x.target_id ? go("admin", "k~" + x.target_id) : null;
  let last = "";
  return <div className="apad">
    {err && <div className="note">{err}</div>}
    <input className="ain" placeholder="Traži radnju, oglas, korisnika…" value={q} onChange={e => setQ(e.target.value)} />
    {l === null ? <div className="cm" style={{ textAlign: "center", padding: 20 }}>Učitavanje…</div> : !fl.length ? <div className="cm" style={{ textAlign: "center", padding: 20 }}>{l.length ? "Nema rezultata." : "Još nema zabilježenih radnji."}</div>
      : fl.map(x => { const d = dfull(x.at), head = d !== last; last = d;
        return <div key={x.id}>{head && <div className="lgd">{d}</div>}<div className="lgr">
          <span className="lgt">{new Date(x.at).toLocaleTimeString("hr-HR", { hour: "2-digit", minute: "2-digit" })}</span>
          <span className="ax"><b>{x.action}</b><small>{x.target_label && <a onClick={() => open(x)}>{x.target_label}</a>}{x.details && ` · ${x.details}`} · {name(x.admin)}</small></span></div></div>; })}
    {l?.length >= 500 && <div className="cm" style={{ textAlign: "center", padding: 10 }}>Prikazano je zadnjih 500 radnji.</div>}
  </div>;
}

export const ADMIN2_CSS = `
.adm .tabs2{overflow-x:auto;scrollbar-width:none;margin-left:-4px;margin-right:-4px;padding:0 4px}.adm .tabs2::-webkit-scrollbar{display:none}.adm .tabs2 button{flex:0 0 auto;padding:10px 13px}
.todo button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:10px 0;font:inherit;cursor:pointer;color:inherit;border-top:1px solid #eef0f5;text-align:left}.todo button:first-of-type{border-top:0}.todo .sx{flex:1;font-weight:600}.todo b{background:#e0483e;color:#fff;border-radius:999px;padding:2px 9px;font-size:var(--fs-sm)}.todo button>svg:last-child{transform:rotate(180deg);opacity:.5}
.todo.ok{display:flex;align-items:center;gap:8px;color:#16a34a;font-weight:600;font-size:var(--fs-sm)}
.dst{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;gap:6px 4px;font-size:var(--fs-sm);margin-bottom:6px}.dst b{font-size:var(--fs-xs);color:var(--mut);text-align:right;font-weight:700;text-transform:uppercase}.dst span{font-weight:600}.dst i{font-style:normal;text-align:right;font-weight:800;font-size:var(--fs-md)}
.soon a{color:var(--brand)}.soon .ab button{white-space:nowrap}
.rvw{background:#fff;border-radius:14px;padding:10px;margin-bottom:8px;border:1.5px solid transparent}.rvw.bad{border-color:#f3b4ae}.rvt{display:flex;gap:10px;cursor:pointer}.rvt .at{width:76px;height:56px;border-radius:10px;overflow:hidden;flex:none;background:#eef0f5;display:flex;align-items:center;justify-content:center}.rvt .at img{width:100%;height:100%;object-fit:cover}
.rvt .ax{display:flex;flex-direction:column;min-width:0}.rvt .ax b{font-size:var(--fs-sm)}.rvt .ax small{color:var(--mut);font-size:var(--fs-xs)}.rvw .ab{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}.rvw .ab button{display:flex;gap:5px;align-items:center}
.sflg{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.sflg span{display:inline-flex;gap:4px;align-items:center;background:#fdecea;color:#b42318;border-radius:8px;padding:4px 8px;font-size:var(--fs-xs);font-weight:700}
.pend{border:1.5px solid #fcd34d}.rh2{display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-xs);color:var(--mut)}.ud,.apad{padding:0 12px}.wide .ud,.wide .apad{padding:0}.ud .box{margin-left:0;margin-right:0}
.rvw .ab button,.udb button{border:0;border-radius:10px;padding:8px 11px;font:inherit;font-size:var(--fs-xs);font-weight:700;cursor:pointer;background:#eef0f5;color:var(--text)}.rvw .ab button.red,.udb button.red{background:#fde8e8;color:#c62828}.rvw .ab button.grn,.udb button.grn{background:#e8f8ee;color:#0f7a3a}
html.dark .rvw .ab button,html.dark .udb button{background:#2c3040;color:var(--line)}html.dark .rvw .ab button.red,html.dark .udb button.red{background:#3a1d22;color:#ff8a8a}html.dark .rvw .ab button.grn,html.dark .udb button.grn{background:#173322;color:#6ee7a0}.btn.red2{background:#e0483e;color:#fff}
.ud .udh{display:flex;gap:12px;align-items:center;margin-bottom:12px}.ud .udh .av.big{width:52px;height:52px;font-size:var(--fs-xl);flex:none}.ud .udh>span:last-child{display:flex;flex-direction:column;min-width:0}.ud .udh b{font-size:var(--fs-lg);display:flex;flex-wrap:wrap;gap:4px;align-items:center}.ud .udh small{color:var(--mut);word-break:break-all}
.udl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.udl div{background:#f4f6fa;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;min-width:0}.udl span{font-size:var(--fs-xs);color:var(--mut);font-weight:700}.udl b{font-size:var(--fs-sm);overflow-wrap:anywhere}
.udb{display:flex;flex-wrap:wrap;gap:6px}.udb button{display:flex;gap:5px;align-items:center}
.lgd{font-size:var(--fs-xs);font-weight:800;color:var(--mut);text-transform:uppercase;margin:14px 2px 6px}.lgr{display:flex;gap:10px;background:#fff;border-radius:12px;padding:9px 12px;margin-bottom:6px}.lgt{font-size:var(--fs-xs);color:var(--mut);font-weight:700;padding-top:1px;flex:none}.lgr .ax{display:flex;flex-direction:column;min-width:0}.lgr b{font-size:var(--fs-sm)}.lgr small{color:var(--mut);font-size:var(--fs-xs);overflow-wrap:anywhere}.lgr a{color:var(--brand);cursor:pointer}
.hidn{background:#fdecea;color:#8a1c12;border-radius:14px;padding:12px 14px;margin:0 0 12px;font-size:var(--fs-sm);line-height:1.45}.hidn b{display:block;margin-bottom:2px}
html.dark .rvw,html.dark .lgr{background:var(--dk-surface)}html.dark .rvw.bad{border-color:#7a2a24}html.dark .rvt .at{background:var(--dk-surface-2)}html.dark .sflg span{background:#3a1d1b;color:#ffb4aa}html.dark .udl div{background:var(--dk-surface-2)}html.dark .todo button{border-color:#2a2f40}
html.dark .lgr a,html.dark .soon a{color:var(--dk-accent)}html.dark .hidn{background:#3a1d1b;color:#ffd2cc}html.dark .pend{border-color:#8a6d16}
`;
