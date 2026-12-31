// Tamna tema – aktivna kad <html> ima klasu "dark"
export const DARK_CSS = `
html.dark .lb{color:var(--mut)!important}
html.dark body,html.dark .app{background:var(--dk-bg)!important;color:#eef0f6!important}
html.dark .hd{background:linear-gradient(160deg,#1b2452,var(--dk-bg))!important}
html.dark .hd .in,html.dark .in,html.dark .sel,html.dark .ta{background:var(--dk-surface)!important;border-color:#2f3446!important;color:#eef0f6!important}
html.dark .in::placeholder{color:#7d849a!important}html.dark .srch{color:#7d849a!important}
html.dark .sec{color:#eef0f6!important}
html.dark .vc,html.dark .vph{background:linear-gradient(165deg,#232a4f,#151a30 75%)!important;box-shadow:0 0 0 1px #2a3150 inset!important}
html.dark .promo,html.dark .card,html.dark .box,html.dark .pf-sum,html.dark .pf-hint{background:var(--dk-surface)!important;box-shadow:none!important;color:#eef0f6!important}
html.dark .promo i{background:rgba(212,245,60,.12)!important;color:var(--lime)!important}html.dark .promo small,html.dark .cm,html.dark .sp small{color:#8f96ab!important}html.dark .promo .go{color:var(--lime)!important}
html.dark .ct{color:#eef0f6!important}html.dark .cp{color:#7f9bff!important}
html.dark .tags span{background:#262a39!important;color:#c3c8d8!important}html.dark .foot{border-color:#2a2e3d!important;color:#8f96ab!important}
html.dark .price{background:rgba(18,20,28,.88)!important;color:#fff!important;box-shadow:none!important}
html.dark .hrt{background:rgba(18,20,28,.8)!important;color:#fff!important}html.dark .hrt.on{color:#ff4d6d!important}
html.dark .nav{background:#181b25!important;border-color:#262a39!important}html.dark .ni{color:#7d849a!important}html.dark .ni.on{color:var(--lime)!important}
html.dark .chip{background:var(--dk-surface)!important;border-color:#2f3446!important;color:#eef0f6!important}html.dark .chip.on{background:#3d63e8!important;border-color:#3d63e8!important;color:#fff!important}
html.dark .sp div{background:#262a39!important}html.dark .bt{color:#7f9bff!important}
html.dark .btn.g{background:var(--dk-surface)!important;color:#eef0f6!important;border-color:#2f3446!important}html.dark .btn.r{background:var(--dk-surface)!important;border-color:#5a2430!important;color:#ff6b7d!important}
html.dark .gal{background:var(--dk-surface)!important}html.dark .th{background:var(--dk-bg)!important}
html.dark .empty div{background:var(--dk-surface)!important;color:#7f9bff!important}
html.dark .pf-top{background:#181b25!important;box-shadow:0 1px 0 #262a39!important}html.dark .pf-tb,html.dark .pf-tb button,html.dark .pf-l{color:#eef0f6!important}
html.dark .pf-st .dot{background:#181b25!important;border-color:#3a4054!important}html.dark .pf-st .cur .dot{background:rgba(79,116,255,.25)!important;border-color:#4f74ff!important}html.dark .pf-st .done .dot{background:#4f74ff!important;border-color:#4f74ff!important}
html.dark .pf-st .ln{background:#2c3142!important}html.dark .pf-st .ln i{background:#4f74ff!important}html.dark .pf-st small{color:#7d849a!important}html.dark .pf-st .cur small,html.dark .pf-st .done small{color:#eef0f6!important}
html.dark .pf-in,html.dark .pf-sel{background:var(--dk-surface)!important;border-color:#2f3446!important;color:#eef0f6!important}html.dark .pf-sel svg{color:#eef0f6!important}
html.dark .pf-sel:disabled,html.dark .pf-in:disabled{background:#171a23!important;border-color:#20242f!important}html.dark .pf-sel:disabled .pl,html.dark .pf-sel:disabled svg,html.dark .pf-in:disabled::placeholder{color:#4a5063!important}
html.dark .pf-act{background:rgba(18,20,28,.94)!important}html.dark .pf-act button:disabled{background:#232735!important;color:#5d6378!important}
html.dark .pf-drop{background:rgba(79,116,255,.08)!important;border-color:#33406e!important;color:#8ea6ff!important}html.dark .pf-drop i{background:var(--dk-surface)!important}
html.dark .pf-tips button{background:rgba(79,116,255,.15)!important;color:#9fb2ff!important}
html.dark .pk{background:var(--dk-bg)!important}html.dark .pk-h,html.dark .pk-h button,html.dark .pk-r{color:#eef0f6!important}html.dark .pk-r,html.dark .pk-sec{border-color:#23273a!important}html.dark .pk-sec{color:#8f96ab!important}
html.dark .pk-s input{background:var(--dk-surface)!important;border-color:#2f3446!important;color:#eef0f6!important}html.dark .pk-rd{border-color:#5d6378!important}html.dark .pk-r.on .pk-rd{border-color:#4f74ff!important}html.dark .pk-r.on .pk-rd:after{background:#4f74ff!important}
html.dark{color-scheme:dark}html.dark .tabs{background:var(--dk-surface)!important}html.dark .tabs button.on{background:#2a2f40!important;color:#fff!important}html.dark .mi{background:var(--dk-surface)!important;color:#eef0f6!important}html.dark .seg{background:var(--dk-bg)!important}html.dark .seg button{color:#8f96ab!important}html.dark .seg button.on{background:#2a2f40!important;color:#fff!important}
html.dark .si{background:rgba(79,116,255,.16)!important;color:#8ea6ff!important}html.dark .note{background:#2a1a20!important;color:#ff9aa8!important}html.dark .note.safe{background:#16251c!important;color:#8fe0a6!important}
html.dark .mc{background:var(--dk-surface)!important;box-shadow:none!important}html.dark .mb b{color:#7f9bff!important}html.dark .lnk{color:#8ea6ff!important}html.dark .lnk.red{color:#ff6b7d!important}
html.dark .cbar{background:rgba(24,27,37,.96)!important;border-color:#262a39!important}html.dark .cb2.wa{background:#15301f!important;color:#4ade80!important}html.dark .cb2.vb{background:#241d3d!important;color:#a996ff!important}html.dark .new.sold{background:#eef0f6!important;color:var(--dk-bg)!important}
html.dark .dtop{background:#181b25!important;box-shadow:0 1px 0 #262a39!important}html.dark .dsr .in{background:#232735!important}html.dark .wide .hero{background:linear-gradient(160deg,#1b2452,var(--dk-bg))!important}
html.dark .pk-r:hover{background:var(--dk-surface)!important}html.dark .filt,html.dark .authw{background:var(--dk-surface)!important;box-shadow:none!important}html.dark .wide .cards .card:hover{box-shadow:0 10px 26px rgba(0,0,0,.4)!important}

html.dark .ah{color:#fff!important}html.dark .asub,html.dark .afoot,html.dark .anote{color:#9aa1b5!important}html.dark .atabs{border-color:#2a2f40!important}html.dark .atabs button{color:#8b92a6!important}html.dark .atabs button.on{color:#fff!important;border-color:var(--lime)!important}html.dark .alink{color:var(--lime)!important}html.dark .abrowse{color:#c9cede!important}html.dark .aok{background:#2b3312!important;color:var(--lime)!important}html.dark .btn.ab{background:var(--lime)!important;color:var(--ink)!important}
html.dark .acheck input{accent-color:var(--lime)}
`;
