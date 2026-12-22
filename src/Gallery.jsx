// Fotografije preko cijelog ekrana: listanje prstom, zumiranje (dva prsta ili dvostruki dodir)
import { useState, useEffect, useRef } from "react";
import { Ic } from "./icons.jsx";

export const GAL_CSS = `
.lbx{position:fixed;inset:0;z-index:90;background:#000;display:flex;flex-direction:column}
.lbx-h{position:absolute;top:0;left:0;right:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:12px 14px calc(12px);color:#fff;background:linear-gradient(rgba(0,0,0,.55),transparent)}
.lbx-h button{width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}.lbx-h span{font-weight:700;font-size:15px}
.lbx-t{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior:contain}.lbx-t::-webkit-scrollbar{display:none}.lbx-t{touch-action:pan-x}.lbx-t.zoom{overflow:hidden;touch-action:none}
.lbx-s{flex:0 0 100%;height:100%;scroll-snap-align:center;display:flex;align-items:center;justify-content:center;overflow:hidden}
.lbx-s img{max-width:100%;max-height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none;transition:transform .2s ease;will-change:transform}.lbx-s img.drag{transition:none}
.lbx-n{position:absolute;top:50%;transform:translateY(-50%);z-index:2;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;display:none;align-items:center;justify-content:center;cursor:pointer}.lbx-n.r svg{transform:rotate(180deg)}
.lbx-th{display:flex;gap:6px;justify-content:center;padding:10px 10px calc(14px + env(safe-area-inset-bottom));overflow-x:auto}.lbx-th img{width:54px;height:40px;object-fit:cover;border-radius:6px;opacity:.45;cursor:pointer;flex:none;border:2px solid transparent}.lbx-th img.on{opacity:1;border-color:#d4f53c}
@media (hover:hover) and (min-width:900px){.lbx-n{display:flex}}`;

export function Lightbox({ photos, start, alt, onClose }) {
  const [i, setI] = useState(start); const [z, setZ] = useState({ s: 1, x: 0, y: 0 }); const tr = useRef(); const g = useRef({}); const img = useRef([]);
  const reset = () => setZ({ s: 1, x: 0, y: 0 });
  const to = (j, smooth = true) => { const t = tr.current; if (!t) return; j = Math.max(0, Math.min(photos.length - 1, j)); reset(); t.scrollTo({ left: j * t.clientWidth, behavior: smooth ? "smooth" : "auto" }); setI(j); };
  useEffect(() => { to(start, false); const k = e => { if (e.key === "ArrowRight") to(iRef.current + 1); if (e.key === "ArrowLeft") to(iRef.current - 1); if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; }; }, []);
  const iRef = useRef(i); iRef.current = i;
  const onScroll = () => { const t = tr.current; const j = Math.round(t.scrollLeft / t.clientWidth); if (j !== iRef.current) { setI(j); reset(); } };
  // Granice pomicanja zumirane slike
  const clamp = (s, x, y) => { const el = img.current[iRef.current]; if (!el) return { s, x, y }; const mx = Math.max(0, (el.offsetWidth * s - window.innerWidth) / 2), my = Math.max(0, (el.offsetHeight * s - window.innerHeight) / 2); return { s, x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) }; };
  const zoomAt = (cx, cy) => { if (z.s > 1) return reset(); const s = 2.5; setZ(clamp(s, (window.innerWidth / 2 - cx) * (s - 1), (window.innerHeight / 2 - cy) * (s - 1))); };
  const d2 = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const ts = e => {
    const t = e.touches, now = Date.now();
    if (t.length === 2) g.current = { pinch: d2(t), s0: z.s, x0: z.x, y0: z.y };
    else if (t.length === 1) {
      if (now - (g.current.tap || 0) < 280) { zoomAt(t[0].clientX, t[0].clientY); g.current = {}; return; }
      g.current = { tap: now, px: t[0].clientX, py: t[0].clientY, x0: z.x, y0: z.y };
    }
  };
  const tm = e => {
    const t = e.touches, G = g.current;
    if (t.length === 2 && G.pinch) { const s = Math.max(1, Math.min(4, G.s0 * d2(t) / G.pinch)); setZ(clamp(s, G.x0 * s / G.s0, G.y0 * s / G.s0)); }
    else if (t.length === 1 && z.s > 1 && G.px != null) setZ(clamp(z.s, G.x0 + t[0].clientX - G.px, G.y0 + t[0].clientY - G.py));
  };
  const te = () => { if (z.s < 1.05) reset(); g.current = { tap: g.current.tap }; };
  return <div className="lbx" role="dialog" aria-label="Fotografije">
    <div className="lbx-h"><span>{i + 1} / {photos.length}</span><button aria-label="Zatvori" onClick={onClose}><Ic n="x" s={24} /></button></div>
    <div ref={tr} className={"lbx-t" + (z.s > 1 ? " zoom" : "")} onScroll={onScroll} onTouchStart={ts} onTouchMove={tm} onTouchEnd={te}>
      {photos.map((p, j) => <div key={j} className="lbx-s" onDoubleClick={e => zoomAt(e.clientX, e.clientY)}><img ref={el => (img.current[j] = el)} src={p} alt={alt} draggable={false} className={g.current.px != null || g.current.pinch ? "drag" : ""} style={j === i ? { transform: `translate(${z.x}px,${z.y}px) scale(${z.s})` } : undefined} /></div>)}
    </div>
    {photos.length > 1 && <><button className="lbx-n" style={{ left: 16 }} aria-label="Prethodna" onClick={() => to(i - 1)}><Ic n="back" s={24} /></button><button className="lbx-n r" style={{ right: 16 }} aria-label="Sljedeća" onClick={() => to(i + 1)}><Ic n="back" s={24} /></button>
      <div className="lbx-th">{photos.map((p, j) => <img key={j} src={p} alt="" className={j === i ? "on" : ""} onClick={() => to(j)} />)}</div></>}
  </div>;
}
