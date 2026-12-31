// Moderni sloj izgleda: font, zaobljenja, sjene, staklena navigacija i mikro-interakcije.
// Dolazi nakon ostalih stilova, a prije tamne teme (DARK_CSS).
export const THEME_CSS = `
body{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}
.logo,.h1,.sec,.sht,h1,h2,h3{letter-spacing:-.02em}
.h1{font-weight:800}
.hd .h1{font-size:var(--fs-2xl);line-height:1.15;margin-top:6px}
.hd .h1+p,.hd .h1+div{opacity:.78}
.sec{font-weight:800}
.hd .logo .hr,.logo span{color:var(--lime)}
/* Kartice: tanki rub + meka slojevita sjena */
.card,.hk,.brg button,.promo,.rcard,.dlr,.gcard{box-shadow:var(--sh)!important;border:1px solid rgba(10,14,34,.05)}
.card{border-radius:20px}
.hk{border-radius:18px}
.brg button{border-radius:18px}
@media (hover:hover){.card:hover,.hk:hover,.brg button:hover,.rcard:hover{transform:translateY(-2px);box-shadow:0 2px 4px rgba(10,14,34,.04),0 18px 36px -12px rgba(10,14,34,.18)!important}}
.card,.hk,.brg button,.rcard,.vc{transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s}
.card:active,.hk:active,.brg button:active,.vc:active,.btn:active,.chip:active{transform:scale(.98)}
.hk-p,.card .pr,.mb b{letter-spacing:-.01em;font-weight:800}
/* Kategorije: tamne pločice s plavim odsjajem */
.vc{border-radius:18px;box-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 10px 24px -10px rgba(10,14,34,.45)!important}
/* Tipke */
.btn{border-radius:14px;box-shadow:0 8px 20px -8px rgba(47,76,240,.55);letter-spacing:-.01em}
.chip{border-radius:999px;border-color:var(--line);font-weight:600}
.chip.on{background:var(--ink);border-color:var(--ink);color:#fff}
/* Vrh početne: tražilica kao "pill" */
.hsr .srch .in{border-radius:16px;box-shadow:0 10px 30px -10px rgba(0,0,0,.45)}
.hqc button{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);backdrop-filter:blur(6px)}
.hqc button:hover{background:rgba(255,255,255,.16)}
.hqc .all{background:var(--lime)!important;color:var(--ink)!important;border-color:var(--lime)!important}
/* Staklena donja navigacija */
.nav{background:rgba(255,255,255,.92);-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);border-top:1px solid rgba(10,14,34,.06)}
/* Polja */
input.in:focus,select:focus,textarea:focus{outline:none;box-shadow:0 0 0 3px rgba(47,76,240,.18)}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
html.dark .card,html.dark .hk,html.dark .brg button,html.dark .rcard,html.dark .dlr,html.dark .gcard{border-color:rgba(255,255,255,.06)}
html.dark .nav{background:rgba(18,20,28,.8)!important}
html.dark .chip.on{background:var(--lime);border-color:var(--lime);color:var(--ink)}
`;
