// Skupni uvoz oglasa iz CSV datoteke (za poslovne račune / autokuće)
import { useState } from "react";
import { Ic } from "./icons.jsx";
import { CATS, BODY, FUELS, GEARS, COLORS, eur, DRIVES, adSlug } from "./data.js";

const MAX_ROWS = 200, MAXPH = 10;
const norm = s => String(s || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const COLS = {
  kategorija: "cat", marka: "make", model: "model", godina: "year", godiste: "year", km: "km", kilometraza: "km", gorivo: "fuel", mjenjac: "gear",
  cijena: "price", grad: "city", mjesto: "city", telefon: "phone", opis: "desc", snaga_kw: "kw", kw: "kw", boja: "color", karoserija: "body",
  vin: "vin", broj_sasije: "vin", slike: "photos", fotografije: "photos", oprema: "equip",
  stanje: "cond", pogon: "drive", obujam_cm3: "cc", obujam: "cc", sjedala: "seats", broj_sjedala: "seats", garancija_mj: "war", garancija: "war",
};
const HEAD = ["kategorija", "marka", "model", "godina", "km", "gorivo", "mjenjac", "cijena", "grad", "telefon", "snaga_kw", "boja", "karoserija", "vin", "opis", "slike", "stanje", "pogon", "obujam_cm3", "sjedala", "garancija_mj"];
const EX = [
  ["Osobni automobili", "Volkswagen", "Golf", "2017", "142000", "Dizel", "Ručni", "11900", "Zagreb", "", "85", "Siva", "Hatchback", "", "Servisna knjiga, prvi vlasnik.", "https://primjer.hr/golf1.jpg | https://primjer.hr/golf2.jpg", "rabljeno", "Prednji", "1598", "5", "12"],
  ["Osobni automobili", "Škoda", "Octavia", "2019", "98000", "Benzin", "Automatik", "16500", "Zagreb", "", "110", "Crna", "Karavan", "", "", "", "rabljeno", "", "", "", ""],
];

// Jednostavan CSV parser: navodnici, "" unutar navodnika, ; , ili tab kao razdjelnik
export function parseCSV(text) {
  text = text.replace(/^\uFEFF/, "");
  const first = text.split(/\r?\n/)[0] || "", d = [";", "\t", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === d) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}

const pick = (v, list) => { const n = norm(v); return list.find(x => norm(x) === n) || (n === "diesel" ? "Dizel" : n === "rucni" || n === "manual" ? "Ručni" : n === "automatski" || n === "automatic" ? "Automatik" : n === "elektricni" || n === "struja" ? "Električni" : ""); };
const num = v => { const s = String(v || "").replace(/\s|\./g, "").replace(",", "."); return s === "" ? NaN : Number(s); };

export function checkRow(r, me) {
  const e = [], y = new Date().getFullYear();
  const catV = String(r.cat || "").trim(), cat = !catV ? 1 : /^\d$/.test(catV) ? +catV : (CATS.find(c => norm(c[2]) === norm(catV) || norm(c[3]) === norm(catV)) || [0])[0];
  if (!CATS.some(c => c[0] === cat)) e.push("nepoznata kategorija");
  const make = String(r.make || "").trim(), model = String(r.model || "").trim();
  if (!make) e.push("nedostaje marka"); if (!model) e.push("nedostaje model");
  const price = num(r.price); if (!(price > 0) || price > 10000000) e.push("neispravna cijena");
  const year = r.year ? num(r.year) : null; if (cat !== 4 && (!(year >= 1900 && year <= y + 1))) e.push("neispravno godište");
  const km = r.km ? num(r.km) : 0; if (!(km >= 0 && km < 5000000)) e.push("neispravna kilometraža");
  const fuel = r.fuel ? pick(r.fuel, FUELS) : ""; if (r.fuel && !fuel) e.push("nepoznato gorivo „" + r.fuel + "“");
  if (cat !== 4 && !fuel) { if (!r.fuel) e.push("nedostaje gorivo"); }
  const gear = r.gear ? pick(r.gear, GEARS) : ""; if (r.gear && !gear) e.push("nepoznat mjenjač „" + r.gear + "“");
  const city = String(r.city || "").trim(); if (!city) e.push("nedostaje grad");
  const phone = String(r.phone || "").trim() || me.phone || ""; if (!/^[+\d\s/()-]{6,}$/.test(phone)) e.push("nedostaje telefon");
  const vin = String(r.vin || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) e.push("neispravan VIN");
  const kw = r.kw ? num(r.kw) : 0, color = r.color ? pick(r.color, COLORS) || String(r.color).trim() : "";
  const body = r.body ? (BODY.find(([k, l]) => norm(k) === norm(r.body) || norm(l).startsWith(norm(r.body))) || [""])[0] : "";
  const photos = String(r.photos || "").split(/[|\s]+/).filter(u => /^https:\/\/\S+$/i.test(u)).slice(0, MAXPH);
  const desc = String(r.desc || "").trim().slice(0, 4000);
  const cond = /^nov/i.test(String(r.cond || "").trim()) ? "novo" : "";
  const drive = r.drive ? (DRIVES.find(d => norm(d) === norm(r.drive)) || (/4x4|awd|4wd|quattro|xdrive|4motion/i.test(r.drive) ? "4x4" : /straz|rwd/i.test(norm(r.drive)) ? "Stražnji" : /pred|fwd/i.test(norm(r.drive)) ? "Prednji" : "")) : "";
  if (r.drive && !drive) e.push("nepoznat pogon „" + r.drive + "“");
  const cc = r.cc ? num(r.cc) : 0, seats = r.seats ? num(r.seats) : 0, war = r.war ? num(r.war) : 0;
  const details = Object.fromEntries(Object.entries({ kw: kw > 0 && kw < 2000 ? Math.round(kw) : 0, color, vin, cond, drive, cc: cc > 0 && cc < 20000 ? Math.round(cc) : 0, seats: seats > 0 && seats < 100 ? Math.round(seats) : 0, war: war > 0 && war <= 120 ? Math.round(war) : 0 }).filter(([, v]) => v));
  return { err: e, row: { cat, make, model, year: year || null, km: Math.round(km) || 0, fuel: fuel || null, gear: gear || null, price, city, phone, descr: desc, photos, thumb: photos[0] || null, body: body || null, owner_name: me.name, details, equip: [] } };
}

export function BulkImport({ me, onImport, onDone }) {
  const [rows, setRows] = useState(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [prog, setProg] = useState(0);
  const tpl = () => {
    const esc = c => /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
    const csv = "\uFEFF" + [HEAD, ...EX].map(r => r.map(esc).join(";")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "vozi-predlozak-oglasa.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const load = async e => {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setErr(""); setRows(null);
    if (f.size > 2e6) return setErr("Datoteka je prevelika (najviše 2 MB).");
    let text = await f.text(); if (text.includes("\uFFFD")) text = new TextDecoder("windows-1250").decode(await f.arrayBuffer()); // Excel u Hrvatskoj često sprema u Windows-1250
    const all = parseCSV(text); if (all.length < 2) return setErr("U datoteci nema oglasa. Prvi red mora biti zaglavlje (marka;model;…).");
    const keys = all[0].map(h => COLS[norm(h)] || null);
    if (!keys.includes("make") || !keys.includes("price")) return setErr("Nisu pronađeni stupci „marka” i „cijena”. Preuzmi predložak i koristi njegove nazive stupaca.");
    const data = all.slice(1, MAX_ROWS + 1).map(r => Object.fromEntries(keys.map((k, i) => [k, r[i]]).filter(([k]) => k)));
    setRows(data.map(d => checkRow(d, me)));
    if (all.length - 1 > MAX_ROWS) setErr(`Uvozi se prvih ${MAX_ROWS} redova.`);
  };
  const good = (rows || []).filter(r => !r.err.length);
  const run = async () => {
    setBusy(true); setErr(""); setProg(0);
    try { for (let i = 0; i < good.length; i += 25) { await onImport(good.slice(i, i + 25).map(r => r.row)); setProg(Math.min(good.length, i + 25)); } onDone(good.length); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  return <><style>{IMPORT_CSS}</style>
    <p className="anote" style={{ marginTop: 0 }}>Pripremi oglase u Excelu, spremi kao <b>CSV</b> i učitaj ovdje. Fotografije se dodaju kao poveznice (https://…) odvojene znakom <b>|</b>, ili ih kasnije dodaš uređivanjem oglasa.</p>
    <button className="btn g" onClick={tpl}><Ic n="download" s={18} />Preuzmi predložak (CSV)</button>
    <label className="btn ab" style={{ cursor: "pointer" }}><Ic n="plus" s={18} />Učitaj CSV datoteku<input type="file" accept=".csv,.txt,text/csv" hidden onChange={load} /></label>
    <div className="cm" style={{ fontSize: 12.5, margin: "4px 0 12px" }}>Obavezno: marka, model, cijena, grad, godina i gorivo (osim za dijelove). Telefon se uzima iz profila ako nije upisan. Gorivo: {FUELS.join(", ")}. Mjenjač: {GEARS.join(", ")}.</div>
    {err && <div className="err">{err}</div>}
    {rows && <>
      <div className="imh"><b>{good.length} od {rows.length} spremno za uvoz</b>{rows.length > good.length && <span>{rows.length - good.length} s greškom</span>}</div>
      <div className="iml">{rows.map((r, i) => <div key={i} className={r.err.length ? "bad" : ""}><span className="n">{i + 2}</span><span className="t"><b>{[r.row.make, r.row.model].filter(Boolean).join(" ") || "—"}</b><small>{r.err.length ? r.err.join(", ") : [r.row.year, r.row.km ? r.row.km.toLocaleString("hr-HR") + " km" : "", r.row.fuel, r.row.city, r.row.photos.length ? r.row.photos.length + " slika" : "bez slika"].filter(Boolean).join(" · ")}</small></span><span className="p">{r.row.price > 0 ? eur(r.row.price) : ""}</span></div>)}</div>
      <button className="btn ab" disabled={busy || !good.length} onClick={run}>{busy ? `Uvozim… ${prog}/${good.length}` : `Uvezi ${good.length} ${good.length === 1 ? "oglas" : good.length % 10 >= 2 && good.length % 10 <= 4 && (good.length % 100 < 12 || good.length % 100 > 14) ? "oglasa" : "oglasa"}`}</button>
      <div className="cm" style={{ fontSize: 12.5, textAlign: "center" }}>Broj lijevo je red u datoteci. Redovi s greškom se preskaču.</div>
    </>}
  </>;
}

export const IMPORT_CSS = `
.imh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0 8px;font-size:var(--fs-sm)}.imh span{color:#c62828;font-size:var(--fs-sm);font-weight:700}
.iml{max-height:46vh;overflow:auto;background:#fff;border-radius:14px;margin-bottom:12px}.iml>div{display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid #eef0f5}.iml>div:last-child{border:0}
.iml .n{flex:none;width:26px;height:26px;border-radius:8px;background:#e8f8ee;color:#0f7a3a;font-size:var(--fs-xs);font-weight:800;display:flex;align-items:center;justify-content:center}.iml .bad .n{background:#fde8e8;color:#c62828}
.iml .t{flex:1;min-width:0}.iml .t b{display:block;font-size:var(--fs-sm);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.iml .t small{display:block;font-size:var(--fs-xs);color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.iml .bad small{color:#c62828;white-space:normal}.iml .p{flex:none;font-weight:800;font-size:var(--fs-sm);color:var(--brand-2)}
html.dark .iml{background:var(--dk-surface)}html.dark .iml>div{border-color:#2c3040}html.dark .iml .p{color:var(--lime)}html.dark .iml .n{background:#173322;color:#6ee7a0}html.dark .iml .bad .n{background:#3a1d22;color:#ff8a8a}html.dark .iml .bad small{color:#ff8a8a}`;

// Izvoz vlastitih oglasa u CSV (stupci kao u predlošku za uvoz + status i statistika)
export function exportAds(ads, stats) {
  const st = Object.fromEntries((stats || []).map(x => [x.ad_id, x])), d = t => t ? new Date(t).toLocaleDateString("hr-HR") : "";
  const H = [...HEAD, "oprema", "status", "objavljen", "istjece", "pregledi", "favoriti", "razgovori", "klikova_nazovi", "klikova_poruka", "poveznica"];
  const rows = ads.map(a => { const s = st[a.id] || {}, dt = a.details || {};
    return [(CATS.find(c => c[0] === a.cat) || [])[2] || "", a.make, a.model, a.year || "", a.km || "", a.fuel || "", a.gear || "", a.price, a.city || "", a.phone || "", dt.kw || "", dt.color || "", (BODY.find(b => b[0] === a.body) || [])[1] || "", dt.vin || "", a.desc || "", (a.photos || []).join(" | "), dt.cond === "novo" ? "novo" : "rabljeno", dt.drive || "", dt.cc || "", dt.seats || "", dt.war || "",
      (a.equip || []).join(", "), a.sold ? "prodan" : a.expired ? "istekao" : "aktivan", d(a.created), d(a.expires), a.views || 0, s.favs || 0, s.convs || 0, s.calls || 0, s.msgs || 0, location.origin + "/oglas/" + adSlug(a) + "-" + a.id]; });
  const esc = c => { c = String(c ?? ""); return /[;"\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; };
  const csv = "\uFEFF" + [H, ...rows].map(r => r.map(esc).join(";")).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = `vozi-moji-oglasi-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return rows.length;
}
