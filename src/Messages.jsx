// Poruke između kupca i prodavača
import { useState, useEffect, useRef } from "react";
import { Ic } from "./icons.jsx";
import { eur } from "./data.js";
import { initials } from "./Profile.jsx";

export const other = (c, me) => (c.buyer === me.id ? { name: c.seller_name || "Prodavač", role: "Prodavač" } : { name: c.buyer_name || "Kupac", role: "Kupac" });
export const unread = (c, me) => c.last_sender && c.last_sender !== me.id && new Date(c.last_at) > new Date(c.buyer === me.id ? c.buyer_read : c.seller_read);
const when = t => {
  const d = new Date(t), now = new Date(), day = 864e5;
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString("hr-HR", { hour: "2-digit", minute: "2-digit" });
  if (now - d < 7 * day) return d.toLocaleDateString("hr-HR", { weekday: "short" });
  return d.toLocaleDateString("hr-HR", { day: "numeric", month: "numeric" });
};

export const MSG_CSS = `
.inbox{padding:12px 12px 110px;max-width:760px;margin:0 auto}.crow{display:flex;gap:12px;align-items:center;background:#fff;border-radius:16px;padding:10px;margin-bottom:8px;cursor:pointer;border:0;width:100%;font:inherit;text-align:left;color:inherit}
.crow .cth{width:58px;height:58px;border-radius:12px;overflow:hidden;flex:none;background:#e8ecf7;display:flex;align-items:center;justify-content:center;position:relative}.crow .cth img{width:100%;height:100%;object-fit:cover}.crow .cth i{position:absolute;right:-2px;bottom:-2px;width:24px;height:24px;border-radius:50%;background:var(--brand);color:#fff;font-style:normal;font-size:var(--fs-xs);font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #fff}
.crow .cx{flex:1;min-width:0}.crow .cx b{display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-md)}.crow .cx b time{font-weight:500;font-size:var(--fs-xs);color:var(--mut);flex:none}.crow .cx small{display:block;font-size:var(--fs-xs);color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crow .cx span{display:block;font-size:var(--fs-sm);color:#5b6275;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.crow.unr .cx span{color:var(--ink);font-weight:700}.crow .dot{width:10px;height:10px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 2px var(--ink);flex:none}
.chat{display:flex;flex-direction:column;min-height:100vh;min-height:100dvh;background:var(--bg)}.chh{position:sticky;top:0;z-index:5;background:linear-gradient(135deg,var(--brand-2),var(--brand));color:#fff;padding:10px 12px;display:flex;align-items:center;gap:10px}.chh .av{width:38px;height:38px;font-size:var(--fs-sm);background:var(--lime);color:var(--ink)}.chh b{display:block;font-size:var(--fs-md)}.chh small{opacity:.8;font-size:var(--fs-xs)}
.chad{display:flex;gap:10px;align-items:center;background:#fff;margin:10px 12px 0;padding:8px;border-radius:14px;cursor:pointer;border:0;font:inherit;text-align:left;color:inherit}.chad .cth{width:48px;height:38px;border-radius:8px;overflow:hidden;background:#e8ecf7;flex:none;display:flex;align-items:center;justify-content:center}.chad .cth img{width:100%;height:100%;object-fit:cover}.chad b{font-size:var(--fs-sm);display:block}.chad small{color:var(--brand);font-weight:800;font-size:var(--fs-sm)}
.msgs{flex:1;padding:14px 12px 90px;display:flex;flex-direction:column;gap:6px;max-width:760px;width:100%;margin:0 auto}.bub{max-width:80%;padding:9px 13px;border-radius:18px;font-size:var(--fs-md);line-height:1.4;white-space:pre-wrap;word-wrap:break-word;background:#fff;align-self:flex-start;border-bottom-left-radius:6px}.bub.me{align-self:flex-end;background:var(--brand);color:#fff;border-bottom-left-radius:18px;border-bottom-right-radius:6px}.bub time{display:block;font-size:var(--fs-xs);opacity:.6;margin-top:3px;text-align:right}
.mday{align-self:center;font-size:var(--fs-xs);color:var(--mut);margin:8px 0 2px}.mhint{text-align:center;color:var(--mut);font-size:var(--fs-sm);margin:20px 10px;line-height:1.5}
.comp{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:760px;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(242,244,247,.96);backdrop-filter:blur(8px);border-top:1px solid #e4e7ee}
.comp textarea{flex:1;resize:none;border:1.5px solid #e0e4ee;border-radius:22px;padding:11px 16px;font:inherit;font-size:var(--fs-md);max-height:120px;outline:none;background:#fff;color:inherit}.comp button{width:46px;height:46px;border-radius:50%;border:0;background:var(--lime);color:var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none;align-self:flex-end}.comp button:disabled{opacity:.5}
.qmsg{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px;position:fixed;bottom:66px;left:50%;transform:translateX(-50%);width:100%;max-width:760px}.qmsg button{white-space:nowrap;border:1.5px solid #d6dbe8;background:#fff;border-radius:18px;padding:7px 12px;font:inherit;font-size:var(--fs-sm);cursor:pointer;color:#2b3142}
html.dark .crow,html.dark .chad,html.dark .bub:not(.me){background:var(--dk-surface)!important;color:#eef0f6}html.dark .crow .cx span{color:#9aa1b5}html.dark .crow.unr .cx span{color:#fff}html.dark .chat{background:var(--dk-bg)}html.dark .chh{background:var(--dk-surface)}html.dark .comp{background:rgba(18,20,28,.96);border-color:#2a2f40}html.dark .comp textarea{background:var(--dk-surface);border-color:#2a2f40}html.dark .bub.me{background:var(--lime);color:var(--ink)}html.dark .chad small{color:var(--lime)}html.dark .qmsg button{background:var(--dk-surface);border-color:#2a2f40;color:#e6e8f0}html.dark .crow .cth,html.dark .chad .cth{background:var(--dk-surface-2)}html.dark .crow .cth i{border-color:var(--dk-surface)}`;

export function Inbox({ me, convs, loaded, go, thumb }) {
  return <div className="inbox">
    {!loaded ? <div className="mhint">Učitavanje…</div> : !convs.length ? null
      : convs.map(c => { const o = other(c, me), nw = unread(c, me); return <button key={c.id} className={"crow" + (nw ? " unr" : "")} onClick={() => go("razgovor", c.id)}>
        <span className="cth">{thumb(c)}<i>{initials(o.name)}</i></span>
        <span className="cx"><b><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.name}</span><time>{when(c.last_at)}</time></b><small>{c.ad_title || "Oglas je obrisan"}{c.ad_price ? " · " + eur(c.ad_price) : ""}</small><span>{c.last_text ? (c.last_sender === me.id ? "Ti: " : "") + c.last_text : "Nema poruka"}</span></span>
        {nw && <span className="dot" />}</button>; })}
  </div>;
}

const QUICK = ["Je li vozilo još dostupno?", "Je li cijena fiksna?", "Kada mogu pogledati vozilo?", "Ima li servisnu knjigu?"];

export function Chat({ me, conv, back, openAd, thumb, api }) {
  const [list, setList] = useState(null); const [txt, setTxt] = useState(""); const [busy, setBusy] = useState(false); const [menu, setMenu] = useState(false); const end = useRef(); const n = useRef(0);
  useEffect(() => {
    if (!conv) return; let live = true;
    const load = async () => { try { const m = await api.msgs(conv.id); if (!live) return; setList(m); if (m.length !== n.current) { n.current = m.length; api.markRead(conv.id); } } catch { if (live) setList(l => l || []); } };
    load(); const t = setInterval(load, 4000); return () => { live = false; clearInterval(t); };
  }, [conv?.id]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [list?.length]);
  if (!conv) return <div className="chat"><div className="chh"><button className="ib" aria-label="Natrag" onClick={back}><Ic n="back" /></button><b>Razgovor</b></div><div className="mhint">Učitavanje…</div></div>;
  const o = other(conv, me), oid = conv.buyer === me.id ? conv.seller : conv.buyer, blocked = (api.blocks || []).includes(oid);
  const send = async t => {
    const body = (t ?? txt).trim(); if (!body || busy) return;
    setBusy(true);
    try { const m = await api.send(conv.id, body); setList(l => [...(l || []), m]); n.current++; if (t == null) setTxt(""); } catch (e) { api.say(/security|policy|42501/i.test(e.message) ? "Ne možeš poslati poruku ovom korisniku." : e.message); } finally { setBusy(false); }
  };
  let day = "";
  return <div className="chat">
    <div className="chh"><button className="ib" aria-label="Natrag" onClick={back}><Ic n="back" /></button><span className="av">{initials(o.name)}</span><span style={{ flex: 1 }}><b>{o.name}</b><small>{o.role}</small></span>
      <button className="ib" aria-label="Više" onClick={() => setMenu(!menu)}><Ic n="more" w={3.2} /></button>
      {menu && <div className="cmenu" onClick={() => setMenu(false)}>{blocked ? <button onClick={() => api.block(oid, false)}><Ic n="undo" s={18} />Odblokiraj korisnika</button> : <button className="red" onClick={() => window.confirm(`Blokirati korisnika ${o.name}? Više ti neće moći slati poruke, a ni ti njemu.`) && api.block(oid, true)}><Ic n="x" s={18} />Blokiraj korisnika</button>}{conv.buyer === me.id && <button onClick={() => api.review?.(oid, o.name)}><Ic n="star" s={18} />Ocijeni prodavača</button>}<button onClick={() => api.report?.(oid, o.name)}><Ic n="flag" s={18} />Prijavi korisnika</button></div>}</div>
    <button className="chad" onClick={() => conv.ad_id && openAd(conv.ad_id)}><span className="cth">{thumb(conv)}</span><span><b>{conv.ad_title || "Oglas je obrisan"}</b>{conv.ad_price ? <small>{eur(conv.ad_price)}</small> : null}</span></button>
    <div className="msgs">
      {list === null ? <div className="mhint">Učitavanje…</div> : !list.length && <div className="mhint">Napiši poruku za {conv.ad_title}.<br />Ne šalji novac unaprijed i dogovori pregled vozila uživo.</div>}
      {(list || []).map(m => { const d = new Date(m.created_at).toLocaleDateString("hr-HR", { day: "numeric", month: "long" }); const show = d !== day; day = d;
        return <div key={m.id} style={{ display: "contents" }}>{show && <div className="mday">{d}</div>}<div className={"bub" + (m.sender === me.id ? " me" : "")}>{m.body}<time>{new Date(m.created_at).toLocaleTimeString("hr-HR", { hour: "2-digit", minute: "2-digit" })}</time></div></div>; })}
      <div ref={end} />
    </div>
    {list && !list.length && conv.buyer === me.id && <div className="qmsg">{QUICK.map(q => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>}
    {blocked ? <div className="blk">Blokirao/la si ovog korisnika.<button onClick={() => api.block(oid, false)}>Odblokiraj</button></div> : <div className="comp"><textarea rows={1} value={txt} maxLength={2000} placeholder="Napiši poruku…" onChange={e => { setTxt(e.target.value); e.target.style.height = "auto"; e.target.style.height = e.target.scrollHeight + "px"; }} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(min-width: 900px)").matches) { e.preventDefault(); send(); } }} />
      <button aria-label="Pošalji" disabled={!txt.trim() || busy} onClick={() => send()}><Ic n="send" s={20} /></button></div>}
  </div>;
}
