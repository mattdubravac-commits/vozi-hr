// Kalkulator kredita, statistika oglasa i administracija
import { useEffect, useState } from "react";
import { Ic } from "./icons.jsx";
import { eur } from "./data.js";

export const EXTRA_CSS = `
.ib.lng{font:inherit;font-weight:800;font-size:13px;letter-spacing:.5px}.dtop .ib.lng{background:rgba(255,255,255,.14);color:#fff;border:0;width:40px;height:40px;border-radius:12px;cursor:pointer;margin-left:6px}
.srt{display:flex!important;align-items:center;gap:4px;margin-top:2px;font-weight:700;color:#2b3142!important}html.dark .srt{color:#e6e8f0!important}
.stars{display:inline-flex;gap:1px;color:#ffb800;vertical-align:-2px}.stars .e{color:#d5d9e4}html.dark .stars .e{color:#3a3f52}
.rvp{display:flex;justify-content:center;gap:6px;margin:6px 0 16px}.rvp button{border:0;background:none;padding:4px;cursor:pointer;color:#d5d9e4;transition:transform .1s}.rvp button.on{color:#ffb800}.rvp button:active{transform:scale(.9)}.rvl{text-align:center;font-weight:700;color:#5d6478;min-height:20px;margin-bottom:6px}
.rvs{display:flex;gap:16px;align-items:center;background:#fff;border-radius:16px;padding:14px;margin:0 12px 10px}.rvs .big{text-align:center;flex:none;min-width:84px}.rvs .big b{display:block;font-size:34px;line-height:1}.rvs .big small{color:var(--mut);font-size:12px}.rvs .dist{flex:1;display:flex;flex-direction:column;gap:3px}.rvs .dist div{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--mut)}.rvs .dist i{flex:1;height:6px;border-radius:3px;background:#eef0f5;overflow:hidden}.rvs .dist i em{display:block;height:100%;background:#ffb800;border-radius:3px}
.rvi{background:#fff;border-radius:14px;padding:12px 14px;margin:0 12px 8px}.rvi .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.rvi .h b{font-size:14px}.rvi .h time{font-size:12px;color:var(--mut)}.rvi p{margin:6px 0 0;font-size:14px;line-height:1.45;white-space:pre-wrap;word-break:break-word}.rvi .lnk{font-size:12.5px;margin-top:6px}
.rvbtn{margin:0 12px 12px!important;width:calc(100% - 24px)!important}
html.dark .rvs,html.dark .rvi{background:#1c1f2b}html.dark .rvs .dist i{background:#2c3040}html.dark .rvl{color:#a3a9bd}html.dark .rvp button{color:#3a3f52}html.dark .rvp button.on{color:#ffb800}
.wide .rvs,.wide .rvi,.wide .rvbtn{margin-left:0!important;margin-right:0!important}.wide .rvbtn{width:auto!important;padding:0 22px}
.vin{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;background:#f5f7fb;border-radius:12px;padding:10px 12px}.vin small{display:block;font-size:11.5px;color:var(--mut)}.vin b{font-family:ui-monospace,Menlo,monospace;font-size:14.5px;letter-spacing:.6px;word-break:break-all}.vin .lnk{flex:none}html.dark .vin{background:#232735}
.st-tiles.st2{margin-top:8px}.st-tiles.st2 span{font-size:11.5px}
.chips{scrollbar-width:none;-ms-overflow-style:none}.chips::-webkit-scrollbar{display:none}
.shd{background:linear-gradient(135deg,#1a3fbf,#2952e3);color:#fff;padding:16px 16px 14px}.sht{font-weight:800;font-size:20px;margin:2px 0 12px}
.shd .srch .in{background:#fff;border:0;height:46px;border-radius:14px;font-size:15px}.shd .srch svg{color:var(--mut)}.sclr{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:#eef0f5;color:#5d6478;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer}.sclr svg{position:static!important;transform:none!important}
.sbar{position:sticky;top:0;z-index:20;background:#f2f4f7;border-bottom:1px solid #e6e9f0}.sbar .chips{padding:10px 12px 2px}.sbar .chip{padding:7px 13px;font-size:13px;font-weight:600}
.stb{display:flex;align-items:center;gap:6px;padding:8px 12px 10px}.stb b{font-size:13.5px;color:#2b3142;white-space:nowrap}.sp2{flex:1}
.ssel{position:relative;display:flex;align-items:center;gap:4px;height:36px;border:1.5px solid #e0e4ee;background:#fff;border-radius:11px;padding:0 8px;color:#2b3142;font-size:13px;font-weight:700}.ssel select{appearance:none;-webkit-appearance:none;border:0;background:none;font:inherit;color:inherit;padding:0;max-width:112px;outline:none;cursor:pointer}.ssel svg{flex:none;color:#6b7290}
.vtg,.fbt{height:36px;border:1.5px solid #e0e4ee;background:#fff;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;color:#2b3142;font:inherit;font-size:13px;font-weight:700}.vtg{width:36px;padding:0;flex:none}.fbt{padding:0 10px;flex:none}.ssel{min-width:0}.ssel select{min-width:0}.fbt.on{border-color:#2952e3;color:#2952e3}.fbt em{font-style:normal;background:#2952e3;color:#fff;border-radius:9px;min-width:18px;height:18px;font-size:11px;display:flex;align-items:center;justify-content:center;padding:0 5px;box-sizing:border-box}
.actf{display:flex;gap:6px;overflow-x:auto;padding:0 12px 10px;scrollbar-width:none}.actf::-webkit-scrollbar{display:none}.actf button{flex:none;display:flex;align-items:center;gap:5px;border:0;background:#e7ecfd;color:#2952e3;border-radius:9px;padding:6px 9px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}.actf .clr{background:none;color:#6b7290;text-decoration:underline}
.sres{padding:12px 0 8px}.rlist{display:flex;flex-direction:column;gap:10px;padding:0 12px}
.rcard{position:relative;display:flex;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 10px rgba(20,30,70,.06);cursor:pointer;min-height:122px}.rcard:active{transform:scale(.99)}.rcard.is-feat{box-shadow:0 0 0 2px #ffb800}.rcard.is-sold{opacity:.62}
.rph{position:relative;width:38%;max-width:170px;flex:none;background:#eef1f8;display:flex;align-items:center;justify-content:center;font-size:40px}.rph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.rb2{position:absolute;left:6px;top:6px;font-style:normal;display:flex;align-items:center;gap:3px;font-size:10px;font-weight:800;letter-spacing:.3px;border-radius:6px;padding:3px 6px}.rb2.n{background:#d4f53c;color:#0e1438}.rb2.f{background:#ffb800;color:#1a1a2e}.rb2.s{background:#1a1a2e;color:#fff}
.rbd{flex:1;min-width:0;padding:11px 12px 10px;display:flex;flex-direction:column}.rt{font-weight:800;font-size:15.5px;line-height:1.25;padding-right:30px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#1a1a2e}
.rs{font-size:12.5px;color:#6b7290;margin-top:4px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rp{margin-top:auto;padding-top:6px;font-weight:800;font-size:17px;color:#1a3fbf;display:flex;align-items:baseline;gap:7px}.rp s{font-size:12px;color:var(--mut);font-weight:600}
.rf{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;color:var(--mut);margin-top:3px}.rf span{display:flex;align-items:center;gap:3px;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rf .bizb{margin-left:4px}
.rh{position:absolute;right:6px;top:6px;width:32px;height:32px;border:0;background:none;color:var(--mut);cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}.rh.on{color:#e5484d}
.fsheet{display:flex;flex-direction:column}.fsb{flex:1;padding:14px 16px 20px!important}.fsf{position:sticky;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));background:inherit;border-top:1px solid #e6e9f0}.fsf .btn{margin:0}
html.dark .sbar{background:#12141c;border-color:#232735}html.dark .stb b{color:#e6e8f0}html.dark .ssel,html.dark .vtg,html.dark .fbt{background:#1c1f2b;border-color:#2c3040;color:#e6e8f0}html.dark .ssel select{color:#e6e8f0}html.dark .ssel select option{background:#1c1f2b}html.dark .fbt.on{border-color:#d4f53c;color:#d4f53c}html.dark .fbt em{background:#d4f53c;color:#0e1438}
html.dark .shd{background:linear-gradient(135deg,#141a3d,#1b2350)}html.dark .shd .srch .in{background:#1c1f2b;color:#e6e8f0}html.dark .sclr{background:#2c3040;color:#c3c8d6}
html.dark .actf button{background:#22305e;color:#a9bbff}html.dark .actf .clr{background:none;color:#8f96ab}
html.dark .rcard{background:#1c1f2b;box-shadow:none}html.dark .rph{background:#232735}html.dark .rt{color:#eef0f6}html.dark .rs,html.dark .rf{color:#8f96ab}html.dark .rp{color:#d4f53c}html.dark .fsf{border-color:#232735}
.tgl{position:relative;width:48px;height:28px;border-radius:14px;background:#cfd4e0;border:0;flex:none;cursor:pointer;transition:background .2s}.tgl:after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}.tgl.on{background:#2952e3}.tgl.on:after{transform:translateX(20px)}html.dark .tgl{background:#3a3f52}html.dark .tgl.on{background:#d4f53c}html.dark .tgl.on:after{background:#0e1438}
.card .feat{position:absolute;left:10px;top:10px;display:flex;align-items:center;gap:4px;background:#ffb800;color:#1a1a2e;border-radius:8px;padding:3px 8px;font-size:11.5px;font-weight:800}.card.is-feat{box-shadow:0 0 0 2px #ffb800,0 4px 16px rgba(255,184,0,.18)}
.bizb{margin-left:6px;background:#e7ecfd;color:#2952e3;border-radius:6px;padding:1px 6px;font-size:10.5px;font-weight:800}
.flg{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.flg span{display:inline-flex;align-items:center;gap:5px;background:#e8f8ee;color:#138a43;border-radius:10px;padding:6px 10px;font-size:13px;font-weight:700}
.eqg{display:grid;grid-template-columns:1fr 1fr;gap:9px 12px}.eqg span{display:flex;align-items:flex-start;gap:7px;font-size:14px;line-height:1.3}.eqg svg{color:#16a34a;margin-top:1px}
.lnk.rep{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:6px 0 16px;color:var(--mut);font-weight:600}
.bizi{display:flex;flex-direction:column;gap:5px;margin-top:10px;font-size:13px;color:#5d6478}.bizi span{display:flex;gap:6px;align-items:flex-start}.vtel{display:inline-flex;align-items:center;gap:5px;margin-top:10px;color:#138a43;font-size:13px;font-weight:700}
.seller b svg{color:#2952e3;vertical-align:-3px;margin-left:5px}img.av.logo{object-fit:contain;background:#fff;border:1px solid #eef0f5}
.fchk{display:flex;gap:6px}.fchk button{flex:1;border:1.5px solid #e1e5ef;background:#fff;border-radius:12px;padding:10px 4px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;color:#2b3142}.fchk button.on{background:#2952e3;border-color:#2952e3;color:#fff}
.rsn{display:flex;flex-direction:column;gap:8px;margin:6px 0 14px}.rsn button{display:flex;align-items:center;gap:10px;text-align:left;border:1.5px solid #e1e5ef;background:#fff;border-radius:14px;padding:13px 14px;font:inherit;font-size:15px;cursor:pointer;color:#1a1a2e}.rsn button i{width:20px;height:20px;border-radius:50%;border:2px solid #c3c8d6;flex:none}.rsn button.on{border-color:#2952e3}.rsn button.on i{border:6px solid #2952e3}
.inst{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;align-items:center;gap:12px;background:#0e1438;color:#fff;border-radius:18px;padding:12px 12px 12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.25);max-width:456px;margin:0 auto}
.inst img{width:42px;height:42px;border-radius:11px;flex:none}.inst span{flex:1;font-size:13px;line-height:1.35}.inst b{display:block;font-size:14.5px}.inst .go{border:0;background:#d4f53c;color:#0e1438;border-radius:12px;padding:9px 12px;font:inherit;font-weight:800;font-size:13.5px;cursor:pointer;flex:none}.inst .cl{border:0;background:none;color:#aab1c8;cursor:pointer;padding:4px;flex:none}
.wide .inst{bottom:20px;right:20px;left:auto;width:400px}
.vis .st-bars{height:120px}.vis .lst{margin-top:6px}.vis .lst div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #eef0f5;font-size:13.5px}.vis .lst div span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vis .lst b{flex:none}
.rpt{background:#fff;border-radius:14px;padding:12px;margin-bottom:8px}.rpt .rh{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--mut)}.rpt b{display:block;font-size:15px;margin:4px 0 2px}.rpt p{margin:4px 0 0;font-size:14px;white-space:pre-wrap}.rpt .ab{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.rpt .ab button{border:0;border-radius:10px;padding:8px 11px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;background:#eef0f5;color:#1a1a2e}.rpt .ab button.red{background:#fde8e8;color:#c62828}.rpt .ab button.grn{background:#e8f8ee;color:#138a43}.rpt.done{opacity:.6}
html.dark .bizb{background:#22305e;color:#a9bbff}html.dark .flg span{background:#173322;color:#6ee7a0}html.dark .bizi{color:#a3a9bd}html.dark .vtel{color:#6ee7a0}html.dark .seller b svg{color:#d4f53c}
html.dark .fchk button,html.dark .rsn button{background:#1c1f2b;border-color:#2c3040;color:#e6e8f0}html.dark .fchk button.on{background:#d4f53c;border-color:#d4f53c;color:#0e1438}html.dark .rsn button.on{border-color:#d4f53c}html.dark .rsn button.on i{border-color:#d4f53c}
html.dark .inst{background:#1c1f2b}html.dark .vis .lst div{border-color:#2c3040}html.dark .rpt{background:#1c1f2b}html.dark .rpt .ab button{background:#2c3040;color:#e8eaf0}html.dark .rpt .ab button.red{background:#3a1d22;color:#ff8a8a}html.dark .rpt .ab button.grn{background:#173322;color:#6ee7a0}
.loan .lrow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:4px}.loan label{display:block;font-size:12px;color:var(--mut);font-weight:600}
.loan input,.loan select{width:100%;box-sizing:border-box;margin-top:4px;border:1.5px solid #e3e6ee;border-radius:12px;padding:10px;font:inherit;font-size:15px;background:#fff;color:inherit}
.loan .lres{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-top:12px;background:#f2f4f8;border-radius:14px;padding:12px 14px}.loan .lres b{font-size:22px;color:#2952e3}.loan .lres small{color:var(--mut);font-size:12px;line-height:1.4;text-align:right}
.loan .lnote{font-size:11.5px;color:var(--mut);margin-top:8px;line-height:1.4}
.oldp{text-decoration:line-through;color:var(--mut);font-weight:600;font-size:14px;margin-left:8px}.dropb{display:inline-flex;align-items:center;gap:4px;background:#e8f8ee;color:#138a43;border-radius:8px;padding:3px 8px;font-size:12px;font-weight:800;margin-top:6px}
.card .drop{position:absolute;left:10px;bottom:10px;background:#16a34a;color:#fff;border-radius:8px;padding:3px 8px;font-size:11.5px;font-weight:800}
.st-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.st-tiles div{background:#f2f4f8;border-radius:14px;padding:12px 10px;text-align:center}.st-tiles b{display:block;font-size:22px}.st-tiles span{font-size:12px;color:var(--mut)}
.st-ch{margin-top:16px}.st-ch .ttl{display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:8px}.st-ch .ttl span{color:var(--mut);font-weight:600}
.st-bars{position:relative;display:flex;align-items:flex-end;gap:2px;height:140px;border-bottom:1px solid #e3e6ee;padding-top:18px}
.st-bars button{flex:1;height:100%;display:flex;align-items:flex-end;border:0;background:none;padding:0;cursor:pointer;position:relative}
.st-bars i{display:block;width:100%;background:#2952e3;border-radius:4px 4px 0 0;min-height:2px}.st-bars i.z{background:#dfe3ec}
.st-bars button.on i,.st-bars button:hover i{background:#1a3bb8}.st-bars em{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);background:#0e1438;color:#fff;font-style:normal;font-size:11.5px;font-weight:700;padding:3px 7px;border-radius:7px;white-space:nowrap;pointer-events:none;z-index:2}
.st-ax{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-top:5px}
.st-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:10px}.st-tbl td{padding:6px 2px;border-bottom:1px solid #eef0f5}.st-tbl td:last-child{text-align:right;font-weight:700}
.adm .tabs2{display:flex;gap:8px;margin:12px 0}.adm .tabs2{gap:6px!important}.adm .tabs2 button{flex:1;border:1.5px solid #e3e6ee;background:#fff;border-radius:12px;padding:10px 2px;font-size:13px!important;white-space:nowrap;font:inherit;font-weight:700;cursor:pointer;color:inherit}.adm .tabs2 button.on{background:#0e1438;color:#fff;border-color:#0e1438}
.adm .kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.adm .kpi div{background:#fff;border-radius:14px;padding:12px 8px;text-align:center}.adm .kpi b{display:block;font-size:20px}.adm .kpi span{font-size:11.5px;color:var(--mut)}
.adm .ain{width:100%;box-sizing:border-box;border:1.5px solid #e3e6ee;border-radius:12px;padding:11px 12px;font:inherit;font-size:15px;margin-bottom:10px;background:#fff;color:inherit}
.adm .arow{display:flex;gap:10px;align-items:center;background:#fff;border-radius:14px;padding:10px;margin-bottom:8px}.adm .arow .at{width:58px;height:44px;border-radius:10px;overflow:hidden;background:#eef0f5;flex:none;display:flex;align-items:center;justify-content:center}.adm .arow .at img{width:100%;height:100%;object-fit:cover}
.adm .arow .ax{flex:1;min-width:0}.adm .arow .ax b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.adm .arow .ax small{display:block;color:var(--mut);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.adm .arow .ab{display:flex;gap:6px;flex:none}.adm .arow .ab button{border:0;border-radius:10px;padding:8px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;background:#eef0f5;color:#1a1a2e}.adm .arow .ab button.red{background:#fde8e8;color:#c62828}.adm .arow .ab button.grn{background:#e8f8ee;color:#138a43}
.adm .tag{display:inline-block;font-size:10.5px;font-weight:800;border-radius:6px;padding:1px 6px;margin-left:6px;vertical-align:middle;background:#fde8e8;color:#c62828}.adm .tag.b{background:#e7ecfd;color:#2952e3}.adm .tag.g{background:#eef0f5;color:#6b7280}
.blk{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center;padding:14px;color:var(--mut);font-size:14px}.blk button{border:0;background:none;color:#2952e3;font:inherit;font-weight:700;cursor:pointer}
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
    <div className="st-tiles st2"><div><b>{s.calls || 0}</b><span>klikova na „Nazovi“</span></div><div><b>{s.msgs || 0}</b><span>klikova na „Pošalji poruku“</span></div><div><b>{s.views ? Math.round(((s.calls || 0) + (s.msgs || 0)) / s.views * 100) : 0}%</b><span>pregleda završi kontaktom</span></div></div>
    <div className="st-ch"><div className="ttl">Pregledi po danima <span>zadnjih 7 dana: {last7}</span></div>
      <div className="st-bars" role="img" aria-label={"Pregledi zadnjih 30 dana, najviše " + max + " u danu"} onMouseLeave={() => setSel(null)}>
        {days.map((d, k) => <button key={d.d} className={sel === k ? "on" : ""} onMouseEnter={() => setSel(k)} onClick={() => setSel(sel === k ? null : k)} aria-label={dshort(d.d) + ": " + d.n}>
          <i className={d.n ? "" : "z"} style={{ height: (d.n / max) * 100 + "%" }} />{sel === k && <em>{dshort(d.d)} · {d.n} {d.n === 1 ? "pregled" : "pregleda"}{(d.c || d.m) ? ` · ${(d.c || 0) + (d.m || 0)} kont.` : ""}</em>}</button>)}
      </div>
      <div className="st-ax"><span>{days[0] && dshort(days[0].d)}</span><span>danas</span></div>
      <button className="lnk" style={{ marginTop: 8 }} onClick={() => setTbl(!tbl)}>{tbl ? "Sakrij tablicu" : "Prikaži kao tablicu"}</button>
      {tbl && <table className="st-tbl"><tbody>{[...days].reverse().filter(d => d.n || d.c || d.m).map(d => <tr key={d.d}><td>{dshort(d.d)}</td><td>{d.n} pregl.{(d.c || d.m) ? ` · ${d.c || 0} poziva · ${d.m || 0} poruka` : ""}</td></tr>)}{!days.some(d => d.n) && <tr><td>Još nema pregleda</td><td /></tr>}</tbody></table>}
    </div>
    <div className="cm" style={{ marginTop: 12, fontSize: 12.5 }}>Pregledi po danima bilježe se od uvođenja statistike. Tvoji pregledi i klikovi se ne broje. Klikovi na kontakt bilježe se od danas.</div>
  </div>;
}

// ===== 2. Administracija =====
export function Admin({ ads, api, thumb, go, title }) {
  const [tab, setTab] = useState("ads"), [q, setQ] = useState(""), [users, setUsers] = useState(null), [err, setErr] = useState(""), [reps, setReps] = useState(null), [showDone, setShowDone] = useState(false);
  const loadU = () => api.users().then(setUsers).catch(e => setErr(e.message));
  const loadR = () => api.reports().then(setReps).catch(() => setReps([]));
  useEffect(() => { loadU(); loadR(); }, []);
  const openReps = (reps || []).filter(r => r.status === "open");
  const t = q.trim().toLowerCase();
  const name = id => users?.find(u => u.id === id);
  const al = ads.filter(a => !t || `${a.make} ${a.model} ${a.city} ${a.ownerName} ${name(a.owner)?.email || ""}`.toLowerCase().includes(t));
  const ul = (users || []).filter(u => !t || `${u.name} ${u.email}`.toLowerCase().includes(t));
  const ban = async (u, on) => { if (on && !window.confirm(`Blokirati korisnika ${u.name}? Njegovi oglasi postaju skriveni, a ne može objavljivati ni slati poruke.`)) return; await api.ban(u.id, on); loadU(); };
  return <div className="wrap adm" style={{ paddingTop: 12, paddingBottom: 30 }}>
    {err && <div className="note">{err}</div>}
    <div className="kpi"><div><b>{users ? users.length : "–"}</b><span>korisnika</span></div><div><b>{ads.filter(a => !a.sold && !a.expired).length}</b><span>aktivnih</span></div><div><b>{ads.filter(a => a.expired).length}</b><span>isteklih</span></div><div><b>{users ? users.filter(u => u.banned).length : "–"}</b><span>blokiranih</span></div></div>
    <div className="tabs2"><button className={tab === "reps" ? "on" : ""} onClick={() => setTab("reps")}>Prijave{openReps.length > 0 && ` (${openReps.length})`}</button><button className={tab === "ads" ? "on" : ""} onClick={() => setTab("ads")}>Oglasi</button><button className={tab === "users" ? "on" : ""} onClick={() => setTab("users")}>Korisnici</button><button className={tab === "vis" ? "on" : ""} onClick={() => setTab("vis")}>Posjete</button></div>
    {tab === "vis" && <Visits load={api.visits} />}
    {tab === "reps" && <>{(reps || []).filter(r => showDone || r.status === "open").map(r => { const ad = ads.find(a => a.id === r.ad_id), ru = name(r.reported_user || ad?.owner), by = name(r.reporter);
      return <div key={r.id} className={"rpt" + (r.status === "done" ? " done" : "")}><div className="rh"><span>{new Date(r.created_at).toLocaleString("hr-HR", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })} · prijavio {by?.name || "korisnik"}</span><span>{r.status === "done" ? "RIJEŠENO" : "NOVO"}</span></div>
        <b>{r.reason}</b><div className="cm">{ad ? <a style={{ color: "#2952e3", cursor: "pointer" }} onClick={() => go("ad", ad.id)}>Oglas: {title(ad)}</a> : r.ad_id ? "Oglas je obrisan" : <>Korisnik: {ru?.name || "?"} ({ru?.email || ""})</>}</div>{r.note && <p translate="no">{r.note}</p>}
        <div className="ab">{r.status === "open" ? <button className="grn" onClick={async () => { await api.setReport(r.id, "done"); loadR(); }}>Riješeno</button> : <button onClick={async () => { await api.setReport(r.id, "open"); loadR(); }}>Vrati</button>}
          {ad && <button className="red" onClick={async () => { await api.delAd(ad); }}>Obriši oglas</button>}
          {ru && !ru.admin && (ru.banned ? <button className="grn" onClick={() => ban(ru, false)}>Odblokiraj {ru.name}</button> : <button className="red" onClick={() => ban(ru, true)}>Blokiraj {ru.name}</button>)}</div></div>; })}
      {reps && !(reps || []).some(r => showDone || r.status === "open") && <div className="cm" style={{ textAlign: "center", padding: 20 }}>Nema novih prijava. 👍</div>}
      {(reps || []).some(r => r.status === "done") && <button className="lnk" onClick={() => setShowDone(!showDone)}>{showDone ? "Sakrij riješene" : "Prikaži i riješene"}</button>}</>}
    {(tab === "ads" || tab === "users") && <input className="ain" placeholder={tab === "ads" ? "Traži oglas, prodavača, email…" : "Traži ime ili email…"} value={q} onChange={e => setQ(e.target.value)} />}
    {tab === "ads" && al.map(a => <div key={a.id} className="arow"><span className="at" onClick={() => go("ad", a.id)}>{thumb(a)}</span>
      <span className="ax" onClick={() => go("ad", a.id)} style={{ cursor: "pointer" }}><b>{title(a)}{a.sold && <span className="tag g">PRODANO</span>}{a.expired && <span className="tag g">ISTEKAO</span>}{name(a.owner)?.banned && <span className="tag">BLOKIRAN</span>}</b><small>{eur(a.price)} · {a.ownerName || "?"} · {name(a.owner)?.email || ""}</small></span>
      <span className="ab"><button className={a.featured ? "grn" : ""} title="Istakni" onClick={() => api.feature(a, a.featured ? 0 : 7)}><Ic n="star" s={15} fill={a.featured ? "currentColor" : "none"} /></button><button className="red" onClick={() => api.delAd(a)}><Ic n="trash" s={15} /></button></span></div>)
    }{tab === "users" && ul.map(u => <div key={u.id} className="arow"><span className="ax"><b>{u.name}{u.admin && <span className="tag b">ADMIN</span>}{api.profs[u.id]?.biz && <span className="tag b">AUTOKUĆA</span>}{u.banned && <span className="tag">BLOKIRAN</span>}</b><small>{u.email} · {u.ads} {u.ads === 1 ? "oglas" : "oglasa"} · od {new Date(u.created_at).toLocaleDateString("hr-HR")}</small></span>
        <span className="ab">{u.ads > 0 && <button onClick={() => go("prodavac", u.id)}>Oglasi</button>}<button className={api.profs[u.id]?.phone_verified ? "grn" : ""} title="Potvrđen telefon" onClick={() => api.verify(u.id, !api.profs[u.id]?.phone_verified)}><Ic n="badge" s={15} /></button>{!u.admin && (u.banned ? <button className="grn" onClick={() => ban(u, false)}>Odblokiraj</button> : <button className="red" onClick={() => ban(u, true)}>Blokiraj</button>)}</span></div>)}
    {tab === "ads" && !al.length && <div className="cm" style={{ textAlign: "center", padding: 20 }}>Nema oglasa.</div>}
  </div>;
}

const Sheet = ({ title, onClose, children }) => <div className="lsheet" role="dialog"><div className="lsh"><button className="ib" aria-label="Zatvori" onClick={onClose}><Ic n="x" /></button><b>{title}</b></div><div className="sheetf wrap">{children}</div></div>;

// ===== 1. Prijava oglasa ili korisnika =====
const REASONS_AD = ["Prevara ili sumnjiv prodavač", "Vozilo je već prodano", "Netočni podaci (km, godina, cijena)", "Tuđe ili lažne fotografije", "Duplikat oglasa", "Neprimjeren sadržaj", "Ostalo"];
const REASONS_USER = ["Prevara ili traži novac unaprijed", "Uznemiravanje ili uvrede", "Neželjene poruke (spam)", "Ostalo"];
export function ReportSheet({ target, onClose, onSend }) {
  const list = target.ad_id ? REASONS_AD : REASONS_USER;
  const [r, setR] = useState(""), [note, setNote] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const send = async () => { if (!r) return setErr("Odaberi razlog prijave."); setBusy(true); setErr(""); try { await onSend(r, note.trim()); } catch (e) { setErr(e.message); setBusy(false); } };
  return <Sheet title={target.ad_id ? "Prijavi oglas" : "Prijavi korisnika"} onClose={onClose}>
    <p className="anote" style={{ marginTop: 0 }}>{target.label}. Prijava je anonimna – prodavač neće znati tko ju je poslao.</p>
    <div className="rsn">{list.map(x => <button key={x} className={r === x ? "on" : ""} onClick={() => setR(x)}><i />{x}</button>)}</div>
    <label className="lb">OPIŠI UKRATKO (NIJE OBAVEZNO)</label><textarea className="in" rows={3} maxLength={1000} value={note} onChange={e => setNote(e.target.value)} style={{ resize: "vertical", fontFamily: "inherit" }} />
    {err && <div className="err">{err}</div>}<button className="btn ab" disabled={busy} onClick={send}>{busy ? "Šaljem…" : "Pošalji prijavu"}</button>
  </Sheet>;
}

// ===== 9. Istaknuti oglas (zasad dogovor e-mailom) =====
export function FeatureInfo({ onClose }) {
  return <Sheet title="Istakni oglas" onClose={onClose}>
    <div className="box" style={{ margin: "4px 0 14px" }}><div style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 800, fontSize: 17 }}><Ic n="star" s={22} fill="#ffb800" />Istaknuti oglas</div>
      <ul style={{ margin: "10px 0 0", paddingLeft: 20, lineHeight: 1.7, fontSize: 14.5 }}><li>prikazuje se <b>na vrhu</b> pretrage i na početnoj u „Istaknuti oglasi“</li><li>ima oznaku <b>„Istaknuto“</b> i istaknut okvir</li><li>trajanje 7 ili 30 dana</li></ul></div>
    <p className="anote">Za isticanje se javi na <a href="mailto:info@vozila.hr?subject=Isticanje%20oglasa" style={{ color: "#2952e3", fontWeight: 700 }}>info@vozila.hr</a> i navedi naslov oglasa. Oglas ističemo čim dogovorimo detalje.</p>
    <a className="btn ab" href="mailto:info@vozila.hr?subject=Isticanje%20oglasa" style={{ textDecoration: "none" }}><Ic n="send" s={18} />Pošalji upit</a>
  </Sheet>;
}

// ===== 11. Poziv na instalaciju aplikacije =====
let deferred = null;
if (typeof window !== "undefined") window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event("vozi-install")); });
export function InstallBanner() {
  const standalone = typeof window !== "undefined" && (matchMedia("(display-mode: standalone)").matches || navigator.standalone);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const [can, setCan] = useState(!!deferred), [hide, setHide] = useState(() => standalone || +localStorage.getItem("vozi_inst_x") > Date.now()), [help, setHelp] = useState(false);
  useEffect(() => { const f = () => setCan(true); window.addEventListener("vozi-install", f); return () => window.removeEventListener("vozi-install", f); }, []);
  useEffect(() => { if (hide || (!can && !ios)) return; const t = setTimeout(() => setShow(true), 2500); return () => clearTimeout(t); }, [hide, can]);
  const [show, setShow] = useState(false);
  if (hide || !show || (!can && !ios)) return null;
  const close = () => { localStorage.setItem("vozi_inst_x", Date.now() + 14 * 864e5); setHide(true); };
  const install = async () => { if (deferred) { deferred.prompt(); const r = await deferred.userChoice; deferred = null; if (r.outcome === "accepted") setHide(true); else close(); } else setHelp(true); };
  return <div className="inst" role="dialog" aria-label="Instaliraj aplikaciju"><img src="/icon-192.png" alt="" />
    <span><b>Instaliraj Vozi.hr</b>{help ? <>Dodirni <b style={{ display: "inline" }}>Podijeli</b> ⬆️ pa <b style={{ display: "inline" }}>Dodaj na početni zaslon</b>.</> : "Otvaraj oglase jednim dodirom s početnog zaslona."}</span>
    {!help && <button className="go" onClick={install}>{ios && !deferred ? "Kako?" : "Instaliraj"}</button>}<button className="cl" aria-label="Zatvori" onClick={close}><Ic n="x" s={18} /></button></div>;
}

// Prikaz posjeta za administratora
function Visits({ load }) {
  const [v, setV] = useState(null), [err, setErr] = useState(""), [sel, setSel] = useState(null);
  useEffect(() => { load().then(setV).catch(e => setErr(e.message)); }, []);
  if (err) return <div className="note">{err}</div>;
  if (!v) return <div className="cm" style={{ textAlign: "center", padding: 20 }}>Učitavanje…</div>;
  const days = v.days || [], max = Math.max(1, ...days.map(d => d.n)), today = days[days.length - 1]?.n || 0, wk = days.slice(-7).reduce((t, d) => t + d.n, 0);
  return <div className="box vis">
    <div className="st-tiles"><div><b>{today}</b><span>posjetitelja danas</span></div><div><b>{wk}</b><span>zadnjih 7 dana</span></div><div><b>{v.total}</b><span>zadnjih 30 dana</span></div></div>
    <div className="st-ch"><div className="ttl">Posjetitelji po danima <span>{v.mobile}% s mobitela</span></div>
      <div className="st-bars" role="img" aria-label="Posjetitelji zadnjih 30 dana" onMouseLeave={() => setSel(null)}>{days.map((d, k) => <button key={d.d} className={sel === k ? "on" : ""} onMouseEnter={() => setSel(k)} onClick={() => setSel(sel === k ? null : k)} aria-label={dshort(d.d) + ": " + d.n}><i className={d.n ? "" : "z"} style={{ height: (d.n / max) * 100 + "%" }} />{sel === k && <em>{dshort(d.d)} · {d.n} posj. · {d.p} str.</em>}</button>)}</div>
      <div className="st-ax"><span>{days[0] && dshort(days[0].d)}</span><span>danas</span></div></div>
    <div className="st-ch"><div className="ttl">Odakle dolaze</div><div className="lst">{(v.refs || []).map(x => <div key={x.k}><span>{x.k}</span><b>{x.n}</b></div>)}{!v.refs?.length && <div><span>Još nema podataka</span></div>}</div></div>
    <div className="st-ch"><div className="ttl">Najposjećenije stranice</div><div className="lst">{(v.pages || []).map(x => <div key={x.k}><span>{x.k === "/" ? "Početna" : x.k}</span><b>{x.n}</b></div>)}</div></div>
    <div className="cm" style={{ marginTop: 12, fontSize: 12.5 }}>Bez kolačića i bez IP adresa – posjetitelj je jedna sesija preglednika. Brojanje traje od danas.</div>
  </div>;
}

// ===== Ocjene prodavača =====
export const Stars = ({ v, s = 14 }) => <span className="stars" aria-label={`Ocjena ${v} od 5`}>{[1, 2, 3, 4, 5].map(k => <Ic key={k} n="star" s={s} fill="currentColor" className={k <= Math.round(v) ? "" : "e"} />)}</span>;
const LBL = ["", "Loše", "Slabo", "Dobro", "Vrlo dobro", "Odlično"];
export function ReviewSheet({ target, onClose, onSave }) {
  const [st, setSt] = useState(target.mine?.stars || 0), [body, setBody] = useState(target.mine?.body || ""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const save = async () => { if (!st) return setErr("Odaberi broj zvjezdica."); setBusy(true); setErr(""); try { await onSave(st, body.trim()); } catch (e) { setErr(/row-level|policy|violates/i.test(e.message) ? "Prodavača možeš ocijeniti nakon što ti odgovori na poruku." : e.message); setBusy(false); } };
  return <Sheet title="Ocijeni prodavača" onClose={onClose}>
    <p className="anote" style={{ marginTop: 0, textAlign: "center" }}>Kakvo je tvoje iskustvo s korisnikom <b>{target.name}</b>?</p>
    <div className="rvp" role="radiogroup" aria-label="Broj zvjezdica">{[1, 2, 3, 4, 5].map(k => <button key={k} role="radio" aria-checked={st === k} aria-label={k + " " + (k === 1 ? "zvjezdica" : k < 5 ? "zvjezdice" : "zvjezdica")} className={k <= st ? "on" : ""} onClick={() => setSt(k)}><Ic n="star" s={40} fill="currentColor" /></button>)}</div>
    <div className="rvl">{LBL[st]}</div>
    <label className="lb">KOMENTAR (NIJE OBAVEZNO)</label><textarea className="in" rows={4} maxLength={1000} value={body} onChange={e => setBody(e.target.value)} placeholder="npr. Vozilo je odgovaralo opisu, dogovor je bio korektan." style={{ resize: "vertical", fontFamily: "inherit" }} />
    {err && <div className="err">{err}</div>}<button className="btn ab" disabled={busy} onClick={save}>{busy ? "Spremam…" : target.mine ? "Spremi izmjene" : "Objavi ocjenu"}</button>
  </Sheet>;
}
export function SellerReviews({ seller, name, me, isAdmin, api, onWrite, stamp }) {
  const [list, setList] = useState(null), [can, setCan] = useState(false);
  useEffect(() => { api.list(seller).then(setList).catch(() => setList([])); if (me && me.id !== seller) api.can(seller).then(setCan).catch(() => setCan(false)); else setCan(false); }, [seller, me?.id, stamp]);
  if (!list) return null;
  const n = list.length, avg = n ? list.reduce((t, r) => t + r.stars, 0) / n : 0, mine = me && list.find(r => r.author === me.id);
  const del = async r => { if (!window.confirm("Obrisati ovu ocjenu?")) return; await api.del(r.id); setList(l => l.filter(x => x.id !== r.id)); };
  if (!n && !can) return null;
  return <><div className="sec">Ocjene prodavača</div>
    {n > 0 && <div className="rvs"><div className="big"><b>{avg.toLocaleString("hr-HR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</b><Stars v={avg} /><small>{n} {n === 1 ? "ocjena" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "ocjene" : "ocjena"}</small></div>
      <div className="dist">{[5, 4, 3, 2, 1].map(k => { const c = list.filter(r => r.stars === k).length; return <div key={k}>{k}<i><em style={{ width: (c / n) * 100 + "%" }} /></i>{c}</div>; })}</div></div>}
    {can && <button className="btn g rvbtn" onClick={() => onWrite({ seller, name, mine })}><Ic n="star" s={18} />{mine ? "Uredi svoju ocjenu" : "Ocijeni prodavača"}</button>}
    {list.map(r => <div key={r.id} className="rvi"><div className="h"><span><b>{r.author_name || "Korisnik"}</b> <Stars v={r.stars} s={13} /></span><time>{new Date(r.created_at).toLocaleDateString("hr-HR")}</time></div>{r.body && <p translate="no">{r.body}</p>}
      {(isAdmin || (me && r.author === me.id)) && <button className="lnk" onClick={() => del(r)}>Obriši</button>}</div>)}</>;
}
