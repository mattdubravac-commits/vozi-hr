// Kalkulator kredita, statistika oglasa i administracija
import { useEffect, useMemo, useState } from "react";
import { Ic } from "./icons.jsx";
import { eur, fold, matches } from "./data.js";
import { Dashboard, Review, PendingDealers, UserDetail, AdminLog, HIDE_REASONS, suspicion } from "./Admin2.jsx";

export const EXTRA_CSS = `
.pay{padding:0 12px}.wide .pay{padding:0}.pay .kpi{margin-left:0;margin-right:0}.pay .kpi b{font-size:var(--fs-md);white-space:nowrap}.payf{background:#fff;border-radius:16px;padding:14px;margin-bottom:14px}.payh{display:block;font-size:var(--fs-md);margin-bottom:10px}.payf .fl{display:block;margin-bottom:10px}.payf .fl>span{display:block;font-size:var(--fs-xs);font-weight:700;color:var(--mut);margin-bottom:4px}.payf .fgrid{padding:0}
.pseg{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}.pseg button{border:1.5px solid #e1e5ef;background:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer;color:inherit}.pseg button.on{background:var(--brand);border-color:var(--brand);color:#fff}
.payad{display:flex;align-items:center;gap:8px;background:#eef2ff;border-radius:12px;padding:10px 12px;font-weight:700;font-size:var(--fs-sm)}.payad span{flex:1}.payad button{border:0;background:none;color:var(--brand);font:inherit;font-weight:700;cursor:pointer}
.payopt{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #eef0f5;background:none;padding:10px 4px;font:inherit;font-size:var(--fs-sm);cursor:pointer;color:inherit}
.payl-h{display:flex;justify-content:space-between;align-items:center;margin:16px 0 6px}.payl-h b{font-size:var(--fs-md)}.payl-h .lnk{display:flex;gap:5px;align-items:center;margin:0}.payr a{color:var(--brand);cursor:pointer}.payr.st{opacity:.55}.payr small{white-space:normal!important;overflow:visible!important}.pay .kpi span{font-size:var(--fs-xs)}
html.dark .payf{background:var(--dk-surface)}html.dark .pseg button:not(.on){background:var(--dk-surface);border-color:#2c3142}html.dark .payad{background:#262c45}html.dark .payad button,html.dark .payr a{color:var(--dk-accent)}html.dark .payopt{border-color:#2a2f40}
.fo{display:flex;align-items:center;gap:12px;border:2px solid #e1e5ef;border-radius:16px;padding:14px;margin-bottom:10px;text-decoration:none;color:inherit}.fo:hover{border-color:var(--brand)}.fo>span:first-child{flex:1;min-width:0}.fo b{display:block;font-size:var(--fs-md)}.fo small{display:block;font-size:var(--fs-sm);color:var(--mut);line-height:1.35}.fo-p{text-align:right;font-size:var(--fs-lg);font-weight:800;white-space:nowrap}.fo-p small{font-weight:600}html.dark .fo{border-color:#2c3142}
.xb{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.xb span{display:inline-flex;align-items:center;gap:3px;font-size:var(--fs-xs);font-weight:700;border-radius:7px;padding:3px 7px}.xb .nv{background:#e8edff;color:#2343c4}.xb .wr{background:#e3f7e8;color:#17703a}.xb .dm{background:#fde7e7;color:#a3242b}
html.dark .xb .nv{background:#262c45;color:#a8b8ff}html.dark .xb .wr{background:#173322;color:#7be0a0}html.dark .xb .dm{background:#3d1f24;color:#ff9aa2}
.eqs+.eqs{margin-top:12px}.eqs>small{display:block;font-size:var(--fs-xs);font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.3px;margin-bottom:6px}
.dcr{margin-bottom:8px;font-size:var(--fs-xs)}.dtools{display:flex;gap:8px;margin-top:12px}.dtools button{flex:1;border:1.5px solid #e1e5ef;background:none;border-radius:12px;padding:9px 4px;font:inherit;font-size:var(--fs-sm);font-weight:700;color:inherit;display:flex;align-items:center;justify-content:center;gap:5px;cursor:pointer}.dtools button.on{background:var(--brand);border-color:var(--brand);color:#fff}html.dark .dtools button:not(.on){border-color:#2c3142}
.lnk2{color:var(--brand);font-weight:700;cursor:pointer;display:inline-block;margin-top:4px}html.dark .lnk2{color:var(--dk-accent)}
.cmpbar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:45;border:0;background:var(--ink);color:#fff;border-radius:999px;padding:10px 10px 10px 16px;font:inherit;font-size:var(--fs-sm);font-weight:700;display:flex;align-items:center;gap:8px;box-shadow:0 6px 22px rgba(14,20,56,.3);cursor:pointer;white-space:nowrap}.cmpbar span{background:var(--lime);color:var(--ink);border-radius:999px;padding:6px 10px;display:flex;align-items:center;gap:4px}.wide .cmpbar{bottom:24px}
.cmpw{padding:12px 14px 0;overflow-x:auto}.wide .cmpw{padding-left:0;padding-right:0}.cmpt{min-width:calc(100px + var(--n) * 120px)}.cmph,.cmpr{display:grid;grid-template-columns:100px repeat(var(--n),1fr);gap:8px}.cmph>div{position:relative;min-width:0}.cmph b{display:block;font-size:var(--fs-sm);margin-top:6px;cursor:pointer;line-height:1.25}
.cimg{aspect-ratio:4/3;border-radius:12px;overflow:hidden;background:#eef1f7;cursor:pointer}.cimg img,.cimg svg{width:100%;height:100%;object-fit:cover}.cmpx{position:absolute;top:5px;right:5px;z-index:1;width:24px;height:24px;border-radius:50%;border:0;background:rgba(14,20,56,.75);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.cmpr{padding:10px 0;border-bottom:1px solid #e9ecf3;font-size:var(--fs-sm);align-items:start}.cmpr>span{color:var(--mut);font-weight:600}.cmpr b{font-weight:700;word-break:break-word}.cmpr b.best{color:#17703a}.cmpr b.best::after{content:" ✓"}html.dark .cmpr{border-color:#2a2f40}html.dark .cmpr b.best{color:#7be0a0}html.dark .cimg{background:var(--dk-surface-2)}
@media print{.cmpbar,.gact,.gb,.dtools,.nav2,nav,.bnav,.dcon,.rep,.th{display:none!important}}
.fgrid .fwide{grid-column:1/-1}.fgrid .fchk{flex-wrap:wrap}.fgrid .fchk button{flex:1 1 40%}
.expb{display:flex;flex-direction:column;gap:8px;margin:14px 12px 0}.expb>div{display:flex;align-items:center;gap:10px;background:#fff7e0;border:1.5px solid #ffd76a;color:#5c4300;border-radius:16px;padding:10px 8px 10px 12px}.expb>div.x{background:#fdecec;border-color:#f5b5b5;color:#7a1c1c}
.expb span{flex:1;min-width:0;cursor:pointer}.expb b{display:block;font-size:var(--fs-sm);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.expb small{display:block;font-size:var(--fs-xs);opacity:.85}.expb .go{flex:none;border:0;background:var(--text);color:#fff;border-radius:10px;padding:8px 12px;font:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer}.expb .cl{flex:none;border:0;background:none;color:inherit;opacity:.6;cursor:pointer;padding:4px;display:flex}
.nb.dot{min-width:0!important;width:10px!important;height:10px!important;padding:0!important;border-radius:50%!important}nav em.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#e5484d;margin-left:4px;padding:0!important;min-width:0!important}
html.dark .expb>div{background:#33290f;border-color:#6b5414;color:#ffe08a}html.dark .expb>div.x{background:#3a1d22;border-color:#6b2a33;color:#ffb3b3}html.dark .expb .go{background:var(--lime);color:var(--ink)}
.wide .expb{margin-left:0;margin-right:0}
.rsp{display:flex;align-items:center;gap:5px;margin-top:8px;color:var(--mut);font-size:var(--fs-sm);font-weight:600}
.srt{display:flex!important;align-items:center;gap:4px;margin-top:2px;font-weight:700;color:#2b3142!important}html.dark .srt{color:#e6e8f0!important}
.stars{display:inline-flex;gap:1px;color:#ffb800;vertical-align:-2px}.stars .e{color:#d5d9e4}html.dark .stars .e{color:#3a3f52}
.rvp{display:flex;justify-content:center;gap:6px;margin:6px 0 16px}.rvp button{border:0;background:none;padding:4px;cursor:pointer;color:#d5d9e4;transition:transform .1s}.rvp button.on{color:#ffb800}.rvp button:active{transform:scale(.9)}.rvl{text-align:center;font-weight:700;color:#5d6478;min-height:20px;margin-bottom:6px}
.rvs{display:flex;gap:16px;align-items:center;background:#fff;border-radius:16px;padding:14px;margin:0 12px 10px}.rvs .big{text-align:center;flex:none;min-width:84px}.rvs .big b{display:block;font-size:34px;line-height:1}.rvs .big small{color:var(--mut);font-size:var(--fs-xs)}.rvs .dist{flex:1;display:flex;flex-direction:column;gap:3px}.rvs .dist div{display:flex;align-items:center;gap:6px;font-size:var(--fs-xs);color:var(--mut)}.rvs .dist i{flex:1;height:6px;border-radius:3px;background:#eef0f5;overflow:hidden}.rvs .dist i em{display:block;height:100%;background:#ffb800;border-radius:3px}
.rvi{background:#fff;border-radius:14px;padding:12px 14px;margin:0 12px 8px}.rvi .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.rvi .h b{font-size:var(--fs-sm)}.rvi .h time{font-size:var(--fs-xs);color:var(--mut)}.rvi p{margin:6px 0 0;font-size:var(--fs-sm);line-height:1.45;white-space:pre-wrap;word-break:break-word}.rvi .lnk{font-size:var(--fs-xs);margin-top:6px}
.rvbtn{margin:0 12px 12px!important;width:calc(100% - 24px)!important}
html.dark .rvs,html.dark .rvi{background:var(--dk-surface)}html.dark .rvs .dist i{background:#2c3040}html.dark .rvl{color:#a3a9bd}html.dark .rvp button{color:#3a3f52}html.dark .rvp button.on{color:#ffb800}
.wide .rvs,.wide .rvi,.wide .rvbtn{margin-left:0!important;margin-right:0!important}.wide .rvbtn{width:auto!important;padding:0 22px}
.vin{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;background:#f5f7fb;border-radius:12px;padding:10px 12px}.vin small{display:block;font-size:var(--fs-xs);color:var(--mut)}.vin b{font-family:ui-monospace,Menlo,monospace;font-size:var(--fs-sm);letter-spacing:.6px;word-break:break-all}.vin .lnk{flex:none}html.dark .vin{background:#232735}
.st-tiles.st2{margin-top:8px}.st-tiles.st2 span{font-size:var(--fs-xs)}
.chips{scrollbar-width:none;-ms-overflow-style:none}.chips::-webkit-scrollbar{display:none}
.shd{background:linear-gradient(135deg,var(--brand-2),var(--brand));color:#fff;padding:16px 16px 14px}.sht{font-weight:800;font-size:var(--fs-xl);margin:2px 0 12px}
.shd .srch .in{background:#fff;border:0;height:46px;border-radius:14px;font-size:var(--fs-md)}.shd .srch svg{color:var(--mut)}.sclr{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:#eef0f5;color:#5d6478;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer}.sclr svg{position:static!important;transform:none!important}
.sbar{position:sticky;top:0;z-index:20;background:var(--bg);border-bottom:1px solid #e6e9f0}.sbar .chips{padding:10px 12px 2px}.sbar .chip{padding:7px 13px;font-size:var(--fs-sm);font-weight:600}
.stb{display:flex;align-items:center;gap:6px;padding:8px 12px 10px}.stb b{font-size:var(--fs-sm);color:#2b3142;white-space:nowrap}.sp2{flex:1}
.ssel{position:relative;display:flex;align-items:center;gap:4px;height:36px;border:1.5px solid #e0e4ee;background:#fff;border-radius:11px;padding:0 8px;color:#2b3142;font-size:var(--fs-sm);font-weight:700}.ssel select{appearance:none;-webkit-appearance:none;border:0;background:none;font:inherit;color:inherit;padding:0;max-width:112px;outline:none;cursor:pointer}.ssel svg{flex:none;color:#6b7290}
.vtg,.fbt{height:36px;border:1.5px solid #e0e4ee;background:#fff;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;color:#2b3142;font:inherit;font-size:var(--fs-sm);font-weight:700}.vtg{width:36px;padding:0;flex:none}.fbt{padding:0 10px;flex:none}.ssel{min-width:0}.ssel select{min-width:0}.fbt.on{border-color:var(--brand);color:var(--brand)}.fbt em{font-style:normal;background:var(--brand);color:#fff;border-radius:9px;min-width:18px;height:18px;font-size:var(--fs-xs);display:flex;align-items:center;justify-content:center;padding:0 5px;box-sizing:border-box}
.actf{display:flex;gap:6px;overflow-x:auto;padding:0 12px 10px;scrollbar-width:none}.actf::-webkit-scrollbar{display:none}.actf button{flex:none;display:flex;align-items:center;gap:5px;border:0;background:#e7ecfd;color:var(--brand);border-radius:9px;padding:6px 9px;font:inherit;font-size:var(--fs-xs);font-weight:700;cursor:pointer;white-space:nowrap}.actf .clr{background:none;color:#6b7290;text-decoration:underline}
.sres{padding:12px 0 8px}.rlist{display:flex;flex-direction:column;gap:10px;padding:0 12px}
.rcard{position:relative;display:flex;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 10px rgba(20,30,70,.06);cursor:pointer;min-height:122px}.rcard:active{transform:scale(.99)}.rcard.is-feat{box-shadow:0 0 0 2px #ffb800}.rcard.is-sold{opacity:.62}
.rph{position:relative;width:38%;max-width:170px;flex:none;background:#eef1f8;display:flex;align-items:center;justify-content:center;font-size:40px}.rph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.rb2{position:absolute;left:6px;top:6px;font-style:normal;display:flex;align-items:center;gap:3px;font-size:var(--fs-xs);font-weight:800;letter-spacing:.3px;border-radius:6px;padding:3px 6px}.rb2.n{background:var(--lime);color:var(--ink)}.rb2.f{background:#ffb800;color:var(--text)}.rb2.s{background:var(--text);color:#fff}
.rbd{flex:1;min-width:0;padding:11px 12px 10px;display:flex;flex-direction:column}.rt{font-weight:800;font-size:var(--fs-md);line-height:1.25;padding-right:30px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text)}
.rs{font-size:var(--fs-xs);color:#6b7290;margin-top:4px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rp{margin-top:auto;padding-top:6px;font-weight:800;font-size:var(--fs-lg);color:var(--brand-2);display:flex;align-items:baseline;gap:7px}.rp s{font-size:var(--fs-xs);color:var(--mut);font-weight:600}
.rf{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:var(--fs-xs);color:var(--mut);margin-top:3px}.rf span{display:flex;align-items:center;gap:3px;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rf .bizb{margin-left:4px}
.rh{position:absolute;right:6px;top:6px;width:32px;height:32px;border:0;background:none;color:var(--mut);cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}.rh.on{color:#e5484d}
.fsheet{display:flex;flex-direction:column}.fsb{flex:1;padding:14px 16px 20px!important}.fsf{position:sticky;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));background:inherit;border-top:1px solid #e6e9f0}.fsf .btn{margin:0}
html.dark .sbar{background:var(--dk-bg);border-color:#232735}html.dark .stb b{color:#e6e8f0}html.dark .ssel,html.dark .vtg,html.dark .fbt{background:var(--dk-surface);border-color:#2c3040;color:#e6e8f0}html.dark .ssel select{color:#e6e8f0}html.dark .ssel select option{background:var(--dk-surface)}html.dark .fbt.on{border-color:var(--lime);color:var(--lime)}html.dark .fbt em{background:var(--lime);color:var(--ink)}
html.dark .shd{background:linear-gradient(135deg,#141a3d,#1b2350)}html.dark .shd .srch .in{background:var(--dk-surface);color:#e6e8f0}html.dark .sclr{background:#2c3040;color:#c3c8d6}
html.dark .actf button{background:#22305e;color:#a9bbff}html.dark .actf .clr{background:none;color:#8f96ab}
html.dark .rcard{background:var(--dk-surface);box-shadow:none}html.dark .rph{background:#232735}html.dark .rt{color:#eef0f6}html.dark .rs,html.dark .rf{color:#8f96ab}html.dark .rp{color:var(--lime)}html.dark .fsf{border-color:#232735}
.tgl{position:relative;width:48px;height:28px;border-radius:14px;background:#cfd4e0;border:0;flex:none;cursor:pointer;transition:background .2s}.tgl:after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}.tgl.on{background:var(--brand)}.tgl.on:after{transform:translateX(20px)}html.dark .tgl{background:#3a3f52}html.dark .tgl.on{background:var(--lime)}html.dark .tgl.on:after{background:var(--ink)}
.card .feat{position:absolute;left:10px;top:10px;display:flex;align-items:center;gap:4px;background:#ffb800;color:var(--text);border-radius:8px;padding:3px 8px;font-size:var(--fs-xs);font-weight:800}.card.is-feat{box-shadow:0 0 0 2px #ffb800,0 4px 16px rgba(255,184,0,.18)}
.bizb{margin-left:6px;background:#e7ecfd;color:var(--brand);border-radius:6px;padding:1px 6px;font-size:var(--fs-xs);font-weight:800}
.flg{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.flg span{display:inline-flex;align-items:center;gap:5px;background:#e8f8ee;color:#0f7a3a;border-radius:10px;padding:6px 10px;font-size:var(--fs-sm);font-weight:700}
.eqg{display:grid;grid-template-columns:1fr 1fr;gap:9px 12px}.eqg span{display:flex;align-items:flex-start;gap:7px;font-size:var(--fs-sm);line-height:1.3}.eqg svg{color:#16a34a;margin-top:1px}
.lnk.rep{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:6px 0 16px;color:var(--mut);font-weight:600}
.bizi{display:flex;flex-direction:column;gap:5px;margin-top:10px;font-size:var(--fs-sm);color:#5d6478}.bizi span{display:flex;gap:6px;align-items:flex-start}.vtel{display:inline-flex;align-items:center;gap:5px;margin-top:10px;color:#0f7a3a;font-size:var(--fs-sm);font-weight:700}
.seller b svg{color:var(--brand);vertical-align:-3px;margin-left:5px}img.av.logo{object-fit:contain;background:#fff;border:1px solid #eef0f5}
.fchk{display:flex;gap:6px}.fchk button{flex:1;border:1.5px solid #e1e5ef;background:#fff;border-radius:12px;padding:10px 4px;font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;color:#2b3142}.fchk button.on{background:var(--brand);border-color:var(--brand);color:#fff}
.rsn{display:flex;flex-direction:column;gap:8px;margin:6px 0 14px}.rsn button{display:flex;align-items:center;gap:10px;text-align:left;border:1.5px solid #e1e5ef;background:#fff;border-radius:14px;padding:13px 14px;font:inherit;font-size:var(--fs-md);cursor:pointer;color:var(--text)}.rsn button i{width:20px;height:20px;border-radius:50%;border:2px solid #c3c8d6;flex:none}.rsn button.on{border-color:var(--brand)}.rsn button.on i{border:6px solid var(--brand)}
.vis .st-bars{height:120px}.vis .lst{margin-top:6px}.vis .lst div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #eef0f5;font-size:var(--fs-sm)}.vis .lst div span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vis .lst b{flex:none}
.rpt{background:#fff;border-radius:14px;padding:12px;margin-bottom:8px}.rpt .rh{display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-xs);color:var(--mut)}.rpt b{display:block;font-size:var(--fs-md);margin:4px 0 2px}.rpt p{margin:4px 0 0;font-size:var(--fs-sm);white-space:pre-wrap}.rpt .ab{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.rpt .ab button{border:0;border-radius:10px;padding:8px 11px;font:inherit;font-size:var(--fs-xs);font-weight:700;cursor:pointer;background:#eef0f5;color:var(--text)}.rpt .ab button.red{background:#fde8e8;color:#c62828}.rpt .ab button.grn{background:#e8f8ee;color:#0f7a3a}.rpt.done{opacity:.6}
html.dark .bizb{background:#22305e;color:#a9bbff}html.dark .flg span{background:#173322;color:#6ee7a0}html.dark .bizi{color:#a3a9bd}html.dark .vtel{color:#6ee7a0}html.dark .seller b svg{color:var(--lime)}
html.dark .fchk button,html.dark .rsn button{background:var(--dk-surface);border-color:#2c3040;color:#e6e8f0}html.dark .fchk button.on{background:var(--lime);border-color:var(--lime);color:var(--ink)}html.dark .rsn button.on{border-color:var(--lime)}html.dark .rsn button.on i{border-color:var(--lime)}
html.dark .vis .lst div{border-color:#2c3040}html.dark .rpt{background:var(--dk-surface)}html.dark .rpt .ab button{background:#2c3040;color:var(--line)}html.dark .rpt .ab button.red{background:#3a1d22;color:#ff8a8a}html.dark .rpt .ab button.grn{background:#173322;color:#6ee7a0}
.oldp{text-decoration:line-through;color:var(--mut);font-weight:600;font-size:var(--fs-sm);margin-left:8px}.dropb{display:inline-flex;align-items:center;gap:4px;background:#e8f8ee;color:#0f7a3a;border-radius:8px;padding:3px 8px;font-size:var(--fs-xs);font-weight:800;margin-top:6px}
.card .drop{position:absolute;left:10px;bottom:10px;background:#16a34a;color:#fff;border-radius:8px;padding:3px 8px;font-size:var(--fs-xs);font-weight:800}
.st-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.st-tiles div{background:#f2f4f8;border-radius:14px;padding:12px 10px;text-align:center}.st-tiles b{display:block;font-size:var(--fs-xl)}.st-tiles span{font-size:var(--fs-xs);color:var(--mut)}
.st-ch{margin-top:16px}.st-ch .ttl{display:flex;justify-content:space-between;font-size:var(--fs-sm);font-weight:700;margin-bottom:8px}.st-ch .ttl span{color:var(--mut);font-weight:600}
.st-bars{position:relative;display:flex;align-items:flex-end;gap:2px;height:140px;border-bottom:1px solid #e3e6ee;padding-top:18px}
.st-bars button{flex:1;height:100%;display:flex;align-items:flex-end;border:0;background:none;padding:0;cursor:pointer;position:relative}
.st-bars i{display:block;width:100%;background:var(--brand);border-radius:4px 4px 0 0;min-height:2px}.st-bars i.z{background:#dfe3ec}
.st-bars button.on i,.st-bars button:hover i{background:#1a3bb8}.st-bars em{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;font-style:normal;font-size:var(--fs-xs);font-weight:700;padding:3px 7px;border-radius:7px;white-space:nowrap;pointer-events:none;z-index:2}
.st-ax{display:flex;justify-content:space-between;font-size:var(--fs-xs);color:var(--mut);margin-top:5px}
.st-tbl{width:100%;border-collapse:collapse;font-size:var(--fs-sm);margin-top:10px}.st-tbl td{padding:6px 2px;border-bottom:1px solid #eef0f5}.st-tbl td:last-child{text-align:right;font-weight:700}
.adm .tabs2{display:flex;gap:8px;margin:12px 0}.adm .tabs2{gap:6px!important}.adm .tabs2 button{flex:1;border:1.5px solid #e3e6ee;background:#fff;border-radius:12px;padding:10px 2px;font-size:var(--fs-sm)!important;white-space:nowrap;font:inherit;font-weight:700;cursor:pointer;color:inherit}.adm .tabs2 button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.adm .kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.adm .kpi div{background:#fff;border-radius:14px;padding:12px 8px;text-align:center}.adm .kpi b{display:block;font-size:var(--fs-xl)}.adm .kpi span{font-size:var(--fs-xs);color:var(--mut)}
.adm .ain{width:100%;box-sizing:border-box;border:1.5px solid #e3e6ee;border-radius:12px;padding:11px 12px;font:inherit;font-size:var(--fs-md);margin-bottom:10px;background:#fff;color:inherit}
.adm .arow{display:flex;gap:10px;align-items:center;background:#fff;border-radius:14px;padding:10px;margin-bottom:8px}.adm .arow .at{width:58px;height:44px;border-radius:10px;overflow:hidden;background:#eef0f5;flex:none;display:flex;align-items:center;justify-content:center}.adm .arow .at img{width:100%;height:100%;object-fit:cover}
.adm .arow .ax{flex:1;min-width:0}.adm .arow .ax b{display:block;font-size:var(--fs-sm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.adm .arow .ax small{display:block;color:var(--mut);font-size:var(--fs-xs);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.adm .arow .ab{display:flex;gap:6px;flex:none}.adm .arow .ab button{border:0;border-radius:10px;padding:8px 10px;font:inherit;font-size:var(--fs-xs);font-weight:700;cursor:pointer;background:#eef0f5;color:var(--text)}.adm .arow .ab button.red{background:#fde8e8;color:#c62828}.adm .arow .ab button.grn{background:#e8f8ee;color:#0f7a3a}
.adm .tag{display:inline-block;font-size:var(--fs-xs);font-weight:800;border-radius:6px;padding:1px 6px;margin-left:6px;vertical-align:middle;background:#fde8e8;color:#c62828}.adm .tag.b{background:#e7ecfd;color:var(--brand)}.adm .tag.g{background:#eef0f5;color:#6b7280}
.blk{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center;padding:14px;color:var(--mut);font-size:var(--fs-sm)}.blk button{border:0;background:none;color:var(--brand);font:inherit;font-weight:700;cursor:pointer}
.cmenu{position:absolute;right:10px;top:54px;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:6px;z-index:30;min-width:200px}.cmenu button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:11px 12px;border-radius:10px;font:inherit;font-size:var(--fs-sm);cursor:pointer;color:var(--text);text-align:left}.cmenu button:hover{background:#f2f4f8}.cmenu button.red{color:#c62828}
html.dark .adm .ain,html.dark .adm .tabs2 button{background:var(--dk-surface);border-color:#2c3040;color:var(--line)}html.dark .st-tiles div{background:var(--dk-surface)}html.dark .loan .lres b{color:var(--lime)}
html.dark .st-bars i{background:var(--lime)}html.dark .st-bars i.z{background:#2c3040}html.dark .st-bars button.on i,html.dark .st-bars button:hover i{background:#eaff7a}html.dark .st-bars em{background:var(--line);color:var(--dk-bg)}html.dark .st-bars{border-color:#2c3040}html.dark .st-tbl td{border-color:#2c3040}
html.dark .adm .kpi div,html.dark .adm .arow{background:var(--dk-surface)}html.dark .adm .arow .at{background:#2c3040}html.dark .adm .arow .ab button{background:#2c3040;color:var(--line)}html.dark .adm .arow .ab button.red{background:#3a1d22;color:#ff8a8a}html.dark .adm .arow .ab button.grn{background:#173322;color:#6ee7a0}html.dark .adm .tabs2 button.on{background:var(--lime);color:var(--ink);border-color:var(--lime)}
html.dark .cmenu{background:var(--dk-surface)}html.dark .cmenu button{color:var(--line)}html.dark .cmenu button:hover{background:#2c3040}html.dark .cmenu button.red{color:#ff8a8a}html.dark .dropb{background:#173322;color:#6ee7a0}
`;

// ===== 8. Kalkulator kredita / leasinga =====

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
export function Admin({ ads, api, thumb, go, title, payAd, sub }) {
  const [tab, setTab0] = useState(() => payAd ? "pay" : sessionStorage.getItem("vozi_admtab") || "dash"), [q, setQ] = useState(""), [users, setUsers] = useState(null), [err, setErr] = useState(""), [reps, setReps] = useState(null), [showDone, setShowDone] = useState(false);
  const loadU = () => api.users().then(setUsers).catch(e => setErr(e.message));
  const loadR = () => api.reports().then(setReps).catch(() => setReps([]));
  useEffect(() => { loadU(); loadR(); }, []);
  const openReps = (reps || []).filter(r => r.status === "open");
  const t = fold(q.trim());
  const name = id => users?.find(u => u.id === id);
  const al = ads.filter(a => !t || matches(`${a.make} ${a.model} ${a.city} ${a.ownerName} ${name(a.owner)?.email || ""}`, q));
  const ul = (users || []).filter(u => !t || matches(`${u.name} ${u.email}`, q));
  const setTab = t => { setTab0(t); sessionStorage.setItem("vozi_admtab", t); setQ(""); };
  const flags = useMemo(() => suspicion(ads), [ads]);
  const queue = ads.filter(a => !a.reviewed && !a.hidden).length, pend = Object.values(api.profs).filter(p => p.bizReq && !p.biz_ok).length;
  const ban = async (u, on) => { if (on && !window.confirm(`Blokirati korisnika ${u.name}? Njegovi oglasi postaju skriveni, a ne može objavljivati ni slati poruke.`)) return; await api.ban(u.id, on); loadU(); };
  return <div className="wrap adm" style={{ paddingTop: 12, paddingBottom: 30 }}>
    {err && <div className="note">{err}</div>}
    {sub?.startsWith("k~") ? <UserDetail uid={sub.slice(2)} users={users} ads={ads} reps={reps} profs={api.profs} api={api} go={go} title={title} thumb={thumb} back={api.back} ban={async (u, on) => { await ban(u, on); }} /> : <>
    <div className="tabs2"><button className={tab === "dash" ? "on" : ""} onClick={() => setTab("dash")}>Pregled</button><button className={tab === "rev" ? "on" : ""} onClick={() => setTab("rev")}>Provjera{queue > 0 && ` (${queue})`}</button><button className={tab === "reps" ? "on" : ""} onClick={() => setTab("reps")}>Prijave{openReps.length > 0 && ` (${openReps.length})`}</button><button className={tab === "ads" ? "on" : ""} onClick={() => setTab("ads")}>Oglasi</button><button className={tab === "users" ? "on" : ""} onClick={() => setTab("users")}>Korisnici{pend > 0 && ` (${pend})`}</button><button className={tab === "vis" ? "on" : ""} onClick={() => setTab("vis")}>Posjete</button><button className={tab === "pay" ? "on" : ""} onClick={() => setTab("pay")}>Plaćanja</button><button className={tab === "log" ? "on" : ""} onClick={() => setTab("log")}>Dnevnik</button></div>
    {tab === "dash" && <Dashboard ads={ads} users={users} reps={reps} profs={api.profs} flags={flags} api={api} go={go} title={title} setTab={setTab} />}
    {tab === "rev" && <Review ads={ads} flags={flags} api={api} go={go} title={title} thumb={thumb} />}
    {tab === "log" && <AdminLog load={api.log} users={users} ads={ads} go={go} />}
    {tab === "users" && <PendingDealers profs={api.profs} users={users} ads={ads} api={api} go={go} />}
    {tab === "vis" && <Visits load={api.visits} />}
    {tab === "pay" && <Payments ads={ads} users={users || []} api={api} go={go} title={title} payAd={payAd} />}
    {tab === "reps" && <>{(reps || []).filter(r => showDone || r.status === "open").map(r => { const ad = ads.find(a => a.id === r.ad_id), ru = name(r.reported_user || ad?.owner), by = name(r.reporter);
      return <div key={r.id} className={"rpt" + (r.status === "done" ? " done" : "")}><div className="rh"><span>{new Date(r.created_at).toLocaleString("hr-HR", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })} · prijavio {by?.name || "korisnik"}</span><span>{r.status === "done" ? "RIJEŠENO" : "NOVO"}</span></div>
        <b>{r.reason}</b><div className="cm">{ad ? <a style={{ color: "var(--brand)", cursor: "pointer" }} onClick={() => go("ad", ad.id)}>Oglas: {title(ad)}</a> : r.ad_id ? "Oglas je obrisan" : <>Korisnik: {ru?.name || "?"} ({ru?.email || ""})</>}</div>{r.note && <p>{r.note}</p>}
        <div className="ab">{r.status === "open" ? <button className="grn" onClick={async () => { await api.setReport(r.id, "done"); loadR(); }}>Riješeno</button> : <button onClick={async () => { await api.setReport(r.id, "open"); loadR(); }}>Vrati</button>}
          {ad && (ad.hidden ? <span className="tag">OGLAS UKLONJEN</span> : <button className="red" onClick={() => api.hide(ad)}>Ukloni oglas</button>)}
          {ru && !ru.admin && (ru.banned ? <button className="grn" onClick={() => ban(ru, false)}>Odblokiraj {ru.name}</button> : <button className="red" onClick={() => ban(ru, true)}>Blokiraj {ru.name}</button>)}</div></div>; })}
      {reps && !(reps || []).some(r => showDone || r.status === "open") && <div className="cm" style={{ textAlign: "center", padding: 20 }}>Nema novih prijava. 👍</div>}
      {(reps || []).some(r => r.status === "done") && <button className="lnk" onClick={() => setShowDone(!showDone)}>{showDone ? "Sakrij riješene" : "Prikaži i riješene"}</button>}</>}
    {(tab === "ads" || tab === "users") && <input className="ain" placeholder={tab === "ads" ? "Traži oglas, prodavača, email…" : "Traži ime ili email…"} value={q} onChange={e => setQ(e.target.value)} />}
    {tab === "ads" && al.map(a => <div key={a.id} className="arow"><span className="at" onClick={() => go("ad", a.id)}>{thumb(a)}</span>
      <span className="ax" onClick={() => go("ad", a.id)} style={{ cursor: "pointer" }}><b>{title(a)}{a.sold && <span className="tag g">PRODANO</span>}{a.expired && <span className="tag g">ISTEKAO</span>}{a.hidden && <span className="tag">UKLONJEN</span>}{!a.reviewed && !a.hidden && <span className="tag g">NA PROVJERI</span>}{flags[a.id] && !a.hidden && <span className="tag" title={flags[a.id].join(", ")}>UPOZORENJE</span>}{name(a.owner)?.banned && <span className="tag">BLOKIRAN</span>}</b><small>{eur(a.price)} · {a.ownerName || "?"} · {name(a.owner)?.email || ""}</small></span>
      <span className="ab"><button className={a.featured ? "grn" : ""} title="Istakni" onClick={() => api.feature(a, a.featured ? 0 : 30)}><Ic n="star" s={15} fill={a.featured ? "currentColor" : "none"} /></button>{a.hidden ? <><button className="grn" title="Vrati oglas" onClick={() => api.unhide(a)}><Ic n="undo" s={15} /></button><button className="red" title="Obriši trajno" onClick={() => api.purge(a)}><Ic n="trash" s={15} /></button></> : <button className="red" title="Ukloni oglas" onClick={() => api.hide(a)}><Ic n="eyeoff" s={15} /></button>}</span></div>)
    }{tab === "users" && ul.map(u => <div key={u.id} className="arow"><span className="ax" style={{ cursor: "pointer" }} onClick={() => go("admin", "k~" + u.id)}><b>{u.name}{u.admin && <span className="tag b">ADMIN</span>}{api.profs[u.id]?.biz && <span className="tag b">AUTOKUĆA</span>}{api.profs[u.id]?.bizReq && !api.profs[u.id]?.biz_ok && <span className="tag g">AUTOKUĆA?</span>}{u.banned && <span className="tag">BLOKIRAN</span>}</b><small>{u.email} · {u.ads} {u.ads === 1 ? "oglas" : "oglasa"} · od {new Date(u.created_at).toLocaleDateString("hr-HR")}</small></span>
        <span className="ab">{u.ads > 0 && <button onClick={() => go("prodavac", u.id)}>Oglasi</button>}<button className={api.profs[u.id]?.phone_verified ? "grn" : ""} title="Potvrđen telefon" onClick={() => api.verify(u.id, !api.profs[u.id]?.phone_verified)}><Ic n="badge" s={15} /></button>{!u.admin && (u.banned ? <button className="grn" onClick={() => ban(u, false)}>Odblokiraj</button> : <button className="red" onClick={() => ban(u, true)}>Blokiraj</button>)}</span></div>)}
    {tab === "ads" && !al.length && <div className="cm" style={{ textAlign: "center", padding: 20 }}>Nema oglasa.</div>}
    </>}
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

// Uklanjanje oglasa (administrator): razlog vidi vlasnik
export function HideSheet({ ad, onClose, onSave }) {
  const [r, setR] = useState(""), [note, setNote] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const save = async () => { if (!r) return setErr("Odaberi razlog."); setBusy(true); setErr(""); try { await onSave(note.trim() ? `${r}: ${note.trim()}` : r); } catch (e) { setErr(e.message); setBusy(false); } };
  return <Sheet title="Ukloni oglas" onClose={onClose}>
    <p className="anote" style={{ marginTop: 0 }}><b>{ad.label}</b> · {ad.owner}. Kupci više neće vidjeti oglas, a vlasnik će u aplikaciji vidjeti razlog. Oglas možeš kasnije vratiti.</p>
    <div className="rsn">{HIDE_REASONS.map(x => <button key={x} className={r === x ? "on" : ""} onClick={() => setR(x)}><i />{x}</button>)}<button className={r === "Ostalo" ? "on" : ""} onClick={() => setR("Ostalo")}><i />Ostalo</button></div>
    <label className="lb">PORUKA VLASNIKU (NIJE OBAVEZNO)</label><textarea className="in" rows={3} maxLength={300} value={note} onChange={e => setNote(e.target.value)} placeholder="npr. Fotografije ne odgovaraju vozilu." style={{ resize: "vertical", fontFamily: "inherit" }} />
    {err && <div className="err">{err}</div>}<button className="btn ab red2" disabled={busy || (r === "Ostalo" && !note.trim())} onClick={save}>{busy ? "Spremam…" : "Ukloni oglas"}</button>
  </Sheet>;
}

// ===== 9. Istaknuti oglas (zasad dogovor e-mailom) =====
export function FeatureInfo({ onClose, ad, onPrices }) {
  const m = t => `mailto:info@vozi.hr?subject=${encodeURIComponent(t + (ad ? ": " + ad : ""))}`;
  const O = ({ t, p, d, l, href }) => <a className="fo" href={href}><span><b>{t}</b><small>{d}</small></span><span className="fo-p">{p}<small>{l}</small></span></a>;
  return <Sheet title="Istakni oglas" onClose={onClose}>
    <p className="anote" style={{ marginTop: 0 }}>Istaknuti oglasi dobivaju više pregleda i upita. Odaberi kako želiš istaknuti oglas{ad ? <> <b>{ad}</b></> : ""}:</p>
    <O t="Istaknuti oglas" p="3,99 €" l="30 dana" d="Na vrhu rezultata pretrage, s oznakom „Istaknuto”" href={m("Istaknuti oglas")} />
    <O t="Na naslovnici" p="9,99 €" l="14 dana" d="U „Istaknuti oglasi” na početnoj stranici" href={m("Oglas na naslovnici")} />
    <p className="anote">Plaćanje karticom uskoro dodajemo. Dotad dodirni opciju i pošalji nam e-poštu: javit ćemo ti se s uputama za plaćanje, a oglas ističemo odmah nakon uplate.</p>
    <button className="lnk2" style={{ border: 0, background: "none", padding: 0, font: "inherit", fontWeight: 700 }} onClick={onPrices}>Pogledaj cijeli cjenik →</button>
  </Sheet>;
}

// Poziv na instalaciju aplikacije je uklonjen; preglednik ne nudi ni svoj (aplikacija se i dalje može dodati iz izbornika preglednika)
if (typeof window !== "undefined") window.addEventListener("beforeinstallprompt", e => e.preventDefault());

// Evidencija plaćanja: upis uplate automatski ističe oglas
const PROD = { feat: ["Istaknuti oglas", 3.99, 30], show: ["Na naslovnici", 9.99, 14], pro: ["Paket Pro (autokuća)", 29, 0], premium: ["Paket Premium (autokuća)", 59, 0], ostalo: ["Ostalo", 0, 0] };
const METH = { uplata: "Uplata na račun", gotovina: "Gotovina", kartica: "Kartica", ostalo: "Ostalo" };
const today = () => new Date().toISOString().slice(0, 10);
const csvEsc = c => { c = String(c ?? ""); return /[;"\n]/.test(c) ? `"${c.replace(/"/g, `""`)}"` : c; };
function Payments({ ads, users, api, go, title, payAd }) {
  const blank = ad => ({ product: "feat", amount: "3.99", days: "30", method: "uplata", ad: ad || "", user: "", payer: "", note: "", paid_on: today() });
  const [f, setF] = useState(() => blank(payAd)), [list, setList] = useState(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [open, setOpen] = useState(!!payAd), [aq, setAq] = useState("");
  const load = () => api.payments().then(setList).catch(e => { setList([]); setMsg(e.message); });
  useEffect(() => { load(); }, []);
  const set = (k, v) => setF(o => ({ ...o, [k]: v }));
  const pickProd = k => setF(o => ({ ...o, product: k, amount: String(PROD[k][1] || ""), days: String(PROD[k][2] || ""), ...(k === "pro" || k === "premium" ? { ad: "" } : {}) }));
  const forAd = f.product === "feat" || f.product === "show", ad = ads.find(a => a.id === f.ad), dealer = f.product === "pro" || f.product === "premium";
  const ok = f.amount !== "" && +String(f.amount).replace(",", ".") >= 0 && (!forAd || f.ad) && (!dealer || f.user || f.payer.trim());
  const save = async () => {
    setBusy(true); setMsg("");
    try {
      await api.addPayment({ p_product: f.product, p_amount: +String(f.amount).replace(",", "."), p_method: f.method, p_ad: f.ad || null, p_user: f.user || null, p_payer: f.payer, p_note: f.note, p_paid_on: f.paid_on, p_days: forAd ? +f.days || 0 : 0 });
      setMsg(forAd && +f.days ? `Uplata je upisana, a oglas je ${f.product === "show" ? "na naslovnici i istaknut" : "istaknut"} ${f.days} dana ✅` : "Uplata je upisana ✅"); setF(blank()); setOpen(false); load(); api.reload();
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  const live = (list || []).filter(p => !p.storno), ym = d => d.slice(0, 7), now = today(), prev = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15).toISOString().slice(0, 7);
  const sum = l => l.reduce((t, p) => t + +p.amount, 0), e2 = n => n.toLocaleString("hr-HR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  const uname = id => users.find(u => u.id === id);
  const csv = () => {
    const H = ["datum", "proizvod", "iznos", "nacin", "oglas", "korisnik", "email", "platitelj", "dana", "istaknut_do", "storno", "napomena"];
    const rows = (list || []).map(p => [p.paid_on, PROD[p.product]?.[0] || p.product, String(p.amount).replace(".", ","), METH[p.method] || p.method, p.ad_title || "", uname(p.user_id)?.name || "", uname(p.user_id)?.email || "", p.payer || "", p.days || "", p.until ? new Date(p.until).toLocaleDateString("hr-HR") : "", p.storno ? "da" : "", p.note || ""]);
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + [H, ...rows].map(r => r.map(csvEsc).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" })); a.download = `vozi-placanja-${now}.csv`; a.click();
  };
  const al = aq.trim() ? ads.filter(a => matches(`${title(a)} ${a.year} ${a.city} ${a.ownerName}`, aq)).slice(0, 8) : [];
  return <div className="pay">
    <div className="kpi"><div><b>{e2(sum(live.filter(p => ym(p.paid_on) === ym(now))))}</b><span>ovaj mjesec</span></div><div><b>{e2(sum(live.filter(p => ym(p.paid_on) === prev)))}</b><span>prošli mjesec</span></div><div><b>{e2(sum(live))}</b><span>ukupno</span></div><div><b>{live.length}</b><span>uplata</span></div></div>
    {msg && <div className={"note" + (msg.includes("✅") ? " safe" : "")} style={{ margin: "0 0 10px" }}><span>{msg}</span></div>}
    {!open ? <button className="btn ab" onClick={() => setOpen(true)}><Ic n="plus" s={18} />Upiši uplatu</button> : <div className="payf">
      <b className="payh">Nova uplata</b>
      <div className="pseg">{Object.entries(PROD).map(([k, [l]]) => <button key={k} className={f.product === k ? "on" : ""} onClick={() => pickProd(k)}>{l}</button>)}</div>
      {forAd && <div className="fl"><span>Oglas</span>{ad ? <div className="payad"><span>{title(ad)} {ad.year} · {ad.ownerName}</span><button onClick={() => set("ad", "")}>Promijeni</button></div>
        : <><input className="in" placeholder="Traži oglas po marki, modelu, prodavaču…" value={aq} onChange={e => setAq(e.target.value)} />{al.map(a => <button key={a.id} className="payopt" onClick={() => { set("ad", a.id); setAq(""); }}>{title(a)} {a.year} · {a.city} · {a.ownerName}</button>)}</>}</div>}
      {!forAd && <label className="fl"><span>Korisnik{dealer ? "" : " (nije obavezno)"}</span><select className="sel" value={f.user} onChange={e => set("user", e.target.value)}><option value="">– odaberi korisnika –</option>{users.map(u => <option key={u.id} value={u.id}>{u.name} · {u.email}</option>)}</select></label>}
      <div className="fgrid"><label className="fl"><span>Iznos (€)</span><input className="in" inputMode="decimal" value={f.amount} onChange={e => set("amount", e.target.value.replace(/[^\d.,]/g, ""))} /></label>
        {forAd && <label className="fl"><span>Istakni na (dana)</span><input className="in" inputMode="numeric" value={f.days} onChange={e => set("days", e.target.value.replace(/\D/g, "").slice(0, 3))} /></label>}
        <label className="fl"><span>Način plaćanja</span><select className="sel" value={f.method} onChange={e => set("method", e.target.value)}>{Object.entries(METH).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="fl"><span>Datum uplate</span><input className="in" type="date" value={f.paid_on} max={now} onChange={e => set("paid_on", e.target.value)} /></label></div>
      <label className="fl"><span>Platitelj (ime ili tvrtka)</span><input className="in" value={f.payer} maxLength={200} onChange={e => set("payer", e.target.value)} placeholder="nije obavezno" /></label>
      <label className="fl"><span>Napomena</span><input className="in" value={f.note} maxLength={1000} onChange={e => set("note", e.target.value)} placeholder="npr. poziv na broj, broj računa" /></label>
      {forAd && +f.days > 0 && ad && <div className="cm" style={{ margin: "4px 0 10px" }}>Nakon spremanja oglas će biti {f.product === "show" ? "na naslovnici i istaknut" : "istaknut"} još {f.days} dana{(f.product === "show" ? ad.showcase : ad.featured) ? " (produžuje se postojeće isticanje)" : ""}.</div>}
      <div className="row"><button className="btn g" onClick={() => { setOpen(false); setF(blank()); }}>Odustani</button><button className="btn ab" disabled={!ok || busy} onClick={save}>{busy ? "Spremam…" : "Spremi uplatu"}</button></div>
    </div>}
    <div className="payl-h"><b>Uplate</b>{(list || []).length > 0 && <button className="lnk" onClick={csv}><Ic n="download" s={15} />Izvoz (CSV)</button>}</div>
    {list === null ? <div className="cm" style={{ textAlign: "center", padding: 20 }}>Učitavanje…</div> : !list.length ? <div className="cm" style={{ textAlign: "center", padding: 20 }}>Još nema upisanih uplata.</div>
      : list.map(p => { const u = uname(p.user_id), a2 = ads.find(a => a.id === p.ad_id);
        return <div key={p.id} className={"arow payr" + (p.storno ? " st" : "")}><span className="ax"><b>{PROD[p.product]?.[0] || p.product} · {e2(+p.amount)}{p.storno && <span className="tag">STORNO</span>}</b>
          <small>{new Date(p.paid_on).toLocaleDateString("hr-HR")} · {METH[p.method]}{p.ad_title && <> · {a2 ? <a onClick={() => go("ad", a2.id)}>{p.ad_title}</a> : p.ad_title + " (obrisan)"}</>}{(u || p.payer) && <> · {p.payer || u?.name}{u?.email ? ` (${u.email})` : ""}</>}{p.until && <> · do {new Date(p.until).toLocaleDateString("hr-HR")}</>}{p.note && <> · {p.note}</>}</small></span>
          <span className="ab"><button className={p.storno ? "grn" : "red"} onClick={async () => { if (!p.storno && !window.confirm("Stornirati ovu uplatu? Isticanje oglasa ostaje dok ga ne ukloniš na oglasu.")) return; await api.storno(p.id, !p.storno); load(); }}>{p.storno ? "Vrati" : "Storno"}</button></span></div>; })}
  </div>;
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
    {list.map(r => <div key={r.id} className="rvi"><div className="h"><span><b>{r.author_name || "Korisnik"}</b> <Stars v={r.stars} s={13} /></span><time>{new Date(r.created_at).toLocaleDateString("hr-HR")}</time></div>{r.body && <p>{r.body}</p>}
      {(isAdmin || (me && r.author === me.id)) && <button className="lnk" onClick={() => del(r)}>Obriši</button>}</div>)}</>;
}
