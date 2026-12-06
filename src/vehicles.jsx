// Vlastite SVG ilustracije vozila (bočni profil, bijela boja) – bez vanjskih slika.
// Sva vozila gledaju ulijevo, viewBox 240x110, tlo na y=96.

const G = 96; // tlo

// Zaobljeni put kroz zadane točke (r = radijus zaobljenja)
const rounded = (pts, r = 8, close = true) => {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const rr = p[2] ?? r;
    if (!close && (i === 0 || i === n - 1)) { d += (i ? "L" : "M") + p[0] + "," + p[1]; continue; }
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(rr, da / 2), rb = Math.min(rr, db / 2);
    const s = [p[0] + (a[0] - p[0]) * ra / da, p[1] + (a[1] - p[1]) * ra / da];
    const e = [p[0] + (b[0] - p[0]) * rb / db, p[1] + (b[1] - p[1]) * rb / db];
    d += (i ? "L" : "M") + s[0].toFixed(1) + "," + s[1].toFixed(1) + "Q" + p[0] + "," + p[1] + " " + e[0].toFixed(1) + "," + e[1].toFixed(1);
  }
  return d + (close ? "Z" : "");
};

const Defs = ({ id }) => (
  <defs>
    <linearGradient id={id + "b"} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#eef1f6" /><stop offset="1" stopColor="#b9c1ce" />
    </linearGradient>
    <linearGradient id={id + "w"} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#5b6475" /><stop offset=".5" stopColor="#262b36" /><stop offset="1" stopColor="#11141a" />
    </linearGradient>
    <radialGradient id={id + "r"} cx=".45" cy=".4" r=".6">
      <stop offset="0" stopColor="#f4f6f9" /><stop offset=".7" stopColor="#b8bfca" /><stop offset="1" stopColor="#7d8594" />
    </radialGradient>
    <radialGradient id={id + "s"} cx=".5" cy=".5" r=".5">
      <stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset="1" stopColor="#000" stopOpacity="0" />
    </radialGradient>
  </defs>
);

const Wheel = ({ x, r = 15, id, spokes = 5, y }) => {
  const cy = y ?? G - r;
  return (
    <g>
      <circle cx={x} cy={cy} r={r} fill="#16181d" />
      <circle cx={x} cy={cy} r={r * .66} fill={`url(#${id}r)`} />
      {Array.from({ length: spokes }, (_, i) => {
        const a = (i / spokes) * Math.PI * 2 - Math.PI / 2;
        return <line key={i} x1={x} y1={cy} x2={x + Math.cos(a) * r * .6} y2={cy + Math.sin(a) * r * .6} stroke="#6f7785" strokeWidth={r * .16} strokeLinecap="round" />;
      })}
      <circle cx={x} cy={cy} r={r * .2} fill="#3a404b" />
      <circle cx={x} cy={cy} r={r * .66} fill="none" stroke="#4b525e" strokeWidth=".8" />
    </g>
  );
};


// Generički automobil: profil (gornja linija + donja s lukovima kotača), prozori, detalji
const Car = ({ id, top, wf, wr, r = 15, win, pillars = [], lights = {}, door = [], extra, open, rimSpokes = 5, ride = 0 }) => {
  const wy = G - r - ride; // središte kotača
  const ar = r + 3.5;      // luk blatobrana
  const front = top[0][0], rear = top[top.length - 1][0];
  const sill = wy + 2;
  // donja linija: od stražnjeg kraja prema prednjem, s lukovima
  const bottom = `L${rear},${sill}L${wr + ar},${sill}A${ar},${ar} 0 0 0 ${wr - ar},${sill}L${wf + ar},${sill}A${ar},${ar} 0 0 0 ${wf - ar},${sill}L${front},${sill}Z`;
  const upper = rounded(top, 9, false).replace(/^M/, "M");
  return (
    <svg viewBox="0 0 240 110" className="veh" aria-hidden="true">
      <Defs id={id} />
      <ellipse cx={(front + rear) / 2} cy={G + 1} rx={(rear - front) / 2 + 6} ry="4.5" fill={`url(#${id}s)`} />
      <circle cx={wf} cy={wy} r={r + 1.5} fill="#0c0d10" /><circle cx={wr} cy={wy} r={r + 1.5} fill="#0c0d10" />
      <path d={upper + bottom} fill={`url(#${id}b)`} stroke="#9aa3b2" strokeWidth=".7" strokeLinejoin="round" />
      {win && <path d={rounded(win, 4)} fill={`url(#${id}w)`} />}
      {pillars.map((p, i) => <path key={i} d={p} fill={`url(#${id}b)`} />)}
      {door.map((d, i) => <path key={i} d={d} fill="none" stroke="#a7afbc" strokeWidth=".8" />)}
      {lights.f && <path d={lights.f} fill="#dfe8f5" stroke="#8d97a6" strokeWidth=".6" />}
      {lights.r && <path d={lights.r} fill="#d8323f" />}
      {extra}
      <path d={`M${front + 6},${sill - 1}L${rear - 6},${sill - 1}`} stroke="#c3cad6" strokeWidth="1.2" opacity=".6" />
      <Wheel x={wf} r={r} id={id} spokes={rimSpokes} y={wy} />
      <Wheel x={wr} r={r} id={id} spokes={rimSpokes} y={wy} />
      {open}
    </svg>
  );
};

// ---------- Vrste karoserije ----------
const Limuzina = () => <Car id="lim" wf={58} wr={180}
  top={[[14, 78], [15, 66, 6], [26, 60], [78, 54, 10], [108, 36, 8], [158, 35, 10], [196, 52, 8], [222, 54, 6], [226, 62, 4], [226, 78]]}
  win={[[86, 53], [111, 39], [155, 38], [186, 52]]}
  pillars={["M135,38L139,38L139,53L134,53Z"]}
  door={["M84,56L84,80", "M136,55L136,80", "M184,56L183,78"]}
  lights={{ f: "M16,64Q22,60 32,60L30,66L17,67Z", r: "M219,55L226,56L226,63L218,62Z" }}
  extra={<path d="M93,51l4,-1l1,3l-4,1z" fill="#cfd5df" />} />;

const Karavan = () => <Car id="kar" wf={58} wr={182}
  top={[[14, 78], [15, 66, 6], [26, 60], [78, 54, 10], [106, 36, 8], [210, 34, 6], [222, 46, 4], [225, 60, 4], [226, 78]]}
  win={[[86, 53], [109, 39], [205, 38], [213, 52]]}
  pillars={["M133,38L137,38L137,53L132,53Z", "M178,38L184,38L184,53L176,53Z"]}
  door={["M84,56L84,80", "M134,55L134,80", "M180,55L182,76"]}
  lights={{ f: "M16,64Q22,60 32,60L30,66L17,67Z", r: "M219,50L225,52L225,62L218,60Z" }}
  extra={<path d="M118,33L200,32" stroke="#4a515d" strokeWidth="1.6" strokeLinecap="round" />} />;

const Hatchback = () => <Car id="hat" wf={60} wr={170}
  top={[[20, 78], [21, 66, 6], [32, 60], [80, 53, 10], [108, 36, 8], [168, 34, 8], [198, 44, 4], [203, 58, 4], [204, 78]]}
  win={[[88, 52], [111, 39], [164, 38], [188, 51]]}
  pillars={["M137,38L141,38L141,52L136,52Z"]}
  door={["M86,55L86,80", "M138,54L138,80"]}
  lights={{ f: "M22,64Q28,60 38,60L36,66L23,67Z", r: "M197,46L202,48L203,58L196,56Z" }} />;

const Kabriolet = () => <Car id="kab" wf={58} wr={180}
  top={[[14, 78], [15, 66, 6], [26, 61], [82, 56, 6], [100, 42, 2], [103, 42, 2], [96, 56, 2], [200, 56, 8], [222, 57, 6], [226, 64, 4], [226, 78]]}
  win={null}
  door={["M98,58L98,80", "M162,58L160,80"]}
  lights={{ f: "M16,65Q22,61 32,61L30,67L17,68Z", r: "M219,58L226,59L226,65L218,64Z" }}
  extra={<g>
    <path d="M86,56L101,42L104,43L91,56Z" fill="#2c323d" opacity=".85" />
    <path d="M128,56Q128,44 138,44L142,44Q146,44 146,56Z" fill="#30353f" />
    <path d="M150,56Q150,46 158,46L162,46Q165,46 165,56Z" fill="#30353f" />
    <path d="M170,56Q178,49 196,52L200,56Z" fill="#5a616d" />
  </g>} />;

const Coupe = () => <Car id="cou" wf={58} wr={178} r={15.5} rimSpokes={10}
  top={[[12, 78], [13, 68, 5], [24, 63], [86, 56, 10], [118, 39, 8], [150, 38, 12], [205, 54, 8], [224, 56, 5], [227, 64, 4], [227, 78]]}
  win={[[94, 55], [120, 42], [146, 41], [178, 52], [150, 55]]}
  pillars={[]}
  door={["M92,58L94,80", "M150,57L148,80"]}
  lights={{ f: "M14,66Q20,62 32,62L30,67L15,69Z", r: "M218,57L227,58L227,64L217,63Z" }}
  extra={<path d="M126,74L170,74" stroke="#a7afbc" strokeWidth=".8" />} />;

const Suv = () => <Car id="suv" wf={60} wr={182} r={17} ride={1}
  top={[[14, 76], [14, 60, 6], [26, 52], [76, 48, 10], [100, 28, 8], [178, 26, 10], [216, 40, 6], [224, 52, 4], [225, 76]]}
  win={[[84, 46], [103, 31], [174, 30], [204, 44]]}
  pillars={["M134,30L139,30L139,46L133,46Z"]}
  door={["M82,49L82,78", "M135,48L135,78", "M188,48L190,76"]}
  lights={{ f: "M15,57Q22,53 34,53L32,59L16,61Z", r: "M216,42L223,46L224,55L216,52Z" }}
  extra={<g><path d="M16,76L32,76M200,76L224,76" stroke="#3a404b" strokeWidth="5" strokeLinecap="round" /><path d="M112,25L170,24" stroke="#4a515d" strokeWidth="1.6" strokeLinecap="round" /></g>} />;

const Van = () => <Car id="van" wf={56} wr={186} r={15.5}
  top={[[14, 78], [15, 62, 6], [26, 54], [58, 46, 10], [86, 22, 10], [214, 20, 8], [222, 26, 4], [225, 60, 4], [226, 78]]}
  win={[[64, 45], [89, 25], [214, 24], [216, 44]]}
  pillars={["M112,25L117,25L117,45L112,45Z", "M162,25L167,25L167,45L162,45Z", "M196,25L200,25L200,45L196,45Z"]}
  door={["M114,47L114,80", "M164,47L164,80"]}
  lights={{ f: "M16,59Q22,55 32,55L31,61L17,62Z", r: "M219,30L225,30L225,50L219,50Z" }}
  extra={<path d="M116,52L162,52" stroke="#a7afbc" strokeWidth="1" />} />;

const Pickup = () => <Car id="pic" wf={56} wr={184} r={17} ride={1}
  top={[[12, 76], [12, 58, 6], [24, 50], [74, 46, 10], [96, 26, 8], [146, 25, 6], [150, 46, 2], [228, 46, 3], [228, 76]]}
  win={[[82, 45], [99, 29], [143, 28], [145, 45]]}
  pillars={["M118,29L123,29L123,45L118,45Z"]}
  door={["M80,48L80,78", "M120,47L120,78", "M148,47L148,78"]}
  lights={{ f: "M13,55Q20,51 32,51L30,57L14,59Z", r: "M223,49L228,49L228,60L223,60Z" }}
  extra={<path d="M150,49L226,49" stroke="#9aa3b2" strokeWidth="1" />} />;

// ---------- Glavne kategorije ----------
const Oldtimer = () => (
  <svg viewBox="0 0 240 110" className="veh" aria-hidden="true">
    <Defs id="old" />
    <ellipse cx="122" cy={G + 1} rx="104" ry="4.5" fill="url(#olds)" />
    {/* blatobrani */}
    <path d={`M18,${G - 10}Q22,58 58,56Q86,56 92,${G - 14}L80,${G - 14}Q76,66 58,66Q38,66 32,${G - 10}Z`} fill="url(#oldb)" stroke="#9aa3b2" strokeWidth=".7" />
    <path d={`M158,${G - 14}Q164,56 192,56Q222,58 226,${G - 10}L214,${G - 10}Q208,66 190,66Q172,66 170,${G - 14}Z`} fill="url(#oldb)" stroke="#9aa3b2" strokeWidth=".7" />
    {/* tijelo */}
    <path d={rounded([[30, 80], [34, 62, 6], [96, 58, 6], [112, 30, 6], [176, 30, 10], [196, 58, 6], [214, 62, 6], [214, 80]], 8)} fill="url(#oldb)" stroke="#9aa3b2" strokeWidth=".7" />
    <path d={rounded([[118, 55], [126, 34], [146, 34], [146, 55]], 3)} fill="url(#oldw)" />
    <path d={rounded([[152, 55], [152, 34], [172, 34], [186, 55]], 3)} fill="url(#oldw)" />
    <path d="M40,62L94,60M110,62L210,62" stroke="#a7afbc" strokeWidth=".8" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${46 + i * 7},64L${46 + i * 7},74`} stroke="#9aa3b2" strokeWidth="1" />)}
    <path d="M90,80L170,80" stroke="#30353f" strokeWidth="3" strokeLinecap="round" />
    <circle cx="26" cy="64" r="6" fill="#e4ebf5" stroke="#8d97a6" />
    <path d="M206,64l8,0l0,5l-8,0z" fill="#d8323f" />
    <path d="M14,86L28,86M214,86L228,86" stroke="#8d97a6" strokeWidth="3" strokeLinecap="round" />
    <Wheel x={58} r={17} id="old" spokes={12} />
    <Wheel x={190} r={17} id="old" spokes={12} />
  </svg>
);

const Motor = () => (
  <svg viewBox="0 0 240 110" className="veh" aria-hidden="true">
    <Defs id="mot" />
    <ellipse cx="122" cy={G + 1} rx="90" ry="4.5" fill="url(#mots)" />
    {/* vilica, ovjes, motor */}
    <path d={`M60,${G - 19}L86,34`} stroke="#c2c8d2" strokeWidth="5" strokeLinecap="round" />
    <path d={`M182,${G - 19}L136,70`} stroke="#4a515d" strokeWidth="7" strokeLinecap="round" />
    <path d={rounded([[100, 56], [146, 56], [150, 80], [108, 84]], 6)} fill="#3b414c" />
    <path d="M110,84Q150,90 196,80" stroke="#9aa3b2" strokeWidth="4" fill="none" strokeLinecap="round" />
    <Wheel x={60} r={19} id="mot" spokes={6} />
    <Wheel x={182} r={19} id="mot" spokes={6} />
    <path d="M44,58Q52,48 66,50" stroke="#16181d" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* oplata */}
    <path d={rounded([[56, 50, 4], [74, 34, 6], [86, 22, 4], [100, 30, 6], [128, 30, 10], [146, 42, 4], [176, 40, 6], [210, 30, 3], [196, 46, 6], [150, 54, 6], [124, 70, 6], [96, 74, 6], [80, 66, 8]], 6)} fill="url(#motb)" stroke="#9aa3b2" strokeWidth=".7" />
    <path d={rounded([[78, 32], [86, 22], [96, 28], [88, 34]], 2)} fill="url(#motw)" />
    <path d={rounded([[146, 41], [178, 39], [176, 44], [150, 46]], 3)} fill="#2c323d" />
    <path d="M60,49L72,40" stroke="#dfe8f5" strokeWidth="4" strokeLinecap="round" />
    <path d="M203,33l7,-3l-3,6z" fill="#d8323f" />
    <path d="M92,52Q112,44 134,46" stroke="#a7afbc" strokeWidth=".8" fill="none" />
    <path d="M96,62L120,56" stroke="#2952e3" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const Kamion = () => (
  <svg viewBox="0 0 240 110" className="veh" aria-hidden="true">
    <Defs id="kam" />
    <ellipse cx="124" cy={G + 1} rx="110" ry="4.5" fill="url(#kams)" />
    {/* sanduk */}
    <path d={rounded([[80, 18], [228, 18], [228, 76], [80, 76]], 4)} fill="url(#kamb)" stroke="#9aa3b2" strokeWidth=".7" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${96 + i * 17},22L${96 + i * 17},72`} stroke="#c9d0db" strokeWidth="1" />)}
    <path d="M80,76L228,76L228,82L80,82Z" fill="#3b414c" />
    {/* kabina */}
    <path d={rounded([[12, 82], [12, 48, 6], [22, 22, 8], [74, 20, 6], [76, 82]], 6)} fill="url(#kamb)" stroke="#9aa3b2" strokeWidth=".7" />
    <path d={rounded([[18, 48], [26, 26], [52, 25], [52, 48]], 3)} fill="url(#kamw)" />
    <path d="M56,26L56,80M18,56L74,56" stroke="#a7afbc" strokeWidth=".8" />
    <path d="M13,62L22,62L22,70L13,70Z" fill="#dfe8f5" stroke="#8d97a6" strokeWidth=".6" />
    <path d="M12,74L40,74" stroke="#3a404b" strokeWidth="6" strokeLinecap="round" />
    <path d="M224,70l4,0l0,6l-4,0z" fill="#d8323f" />
    <Wheel x={42} r={14} id="kam" spokes={8} />
    <Wheel x={170} r={14} id="kam" spokes={8} />
    <Wheel x={202} r={14} id="kam" spokes={8} />
  </svg>
);

const Brod = () => (
  <svg viewBox="0 0 240 110" className="veh" aria-hidden="true">
    <Defs id="bro" />
    <path d="M10,92Q40,86 70,92T130,92T190,92T240,92" stroke="#5b7cff" strokeOpacity=".35" strokeWidth="2" fill="none" />
    {/* trup */}
    <path d={rounded([[14, 58, 2], [222, 58, 4], [206, 86, 10], [52, 86, 10]], 6)} fill="url(#brob)" stroke="#9aa3b2" strokeWidth=".7" />
    <path d="M26,70L214,70" stroke="#2952e3" strokeWidth="3" />
    <path d="M44,80L208,80" stroke="#a7afbc" strokeWidth=".8" />
    {/* nadgrađe */}
    <path d={rounded([[70, 58], [98, 34, 6], [178, 32, 6], [192, 58]], 5)} fill="url(#brob)" stroke="#9aa3b2" strokeWidth=".7" />
    <path d={rounded([[84, 56], [104, 38], [170, 37], [178, 56]], 4)} fill="url(#brow)" />
    <path d="M134,38L134,56M158,37L158,56" stroke="#e8ecf2" strokeWidth="3" />
    <path d={rounded([[110, 32], [118, 20], [164, 20], [166, 32]], 3)} fill="url(#brob)" stroke="#9aa3b2" strokeWidth=".7" />
    <path d="M140,20L140,8M134,12L146,12" stroke="#8d97a6" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M118,24L162,24" stroke="#30353f" strokeWidth="3" strokeLinecap="round" />
    <path d="M196,58L226,52" stroke="#8d97a6" strokeWidth="1.4" />
  </svg>
);

const Dijelovi = () => (
  <svg viewBox="0 0 240 110" className="veh" aria-hidden="true">
    <Defs id="dij" />
    <ellipse cx="120" cy={G + 3} rx="78" ry="4.5" fill="url(#dijs)" />
    {/* guma s felgom */}
    <circle cx="96" cy="56" r="40" fill="#16181d" />
    <circle cx="96" cy="56" r="40" fill="none" stroke="#2a2e36" strokeWidth="6" strokeDasharray="3 4" />
    <circle cx="96" cy="56" r="27" fill="url(#dijr)" />
    {Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      return <path key={i} d={`M${96 + Math.cos(a - .16) * 7},${56 + Math.sin(a - .16) * 7}L${96 + Math.cos(a - .12) * 25},${56 + Math.sin(a - .12) * 25}L${96 + Math.cos(a + .12) * 25},${56 + Math.sin(a + .12) * 25}L${96 + Math.cos(a + .16) * 7},${56 + Math.sin(a + .16) * 7}Z`} fill="#7c8492" />;
    })}
    <circle cx="96" cy="56" r="8" fill="#3a404b" /><circle cx="96" cy="56" r="3" fill="#c9ced6" />
    {/* ključ */}
    <g transform="rotate(-40 168 60)">
      <rect x="134" y="54" width="70" height="12" rx="6" fill="url(#dijb)" stroke="#9aa3b2" strokeWidth=".7" />
      <path d="M200,60m-14,0a14,14 0 1,0 28,0a14,14 0 1,0 -28,0" fill="url(#dijb)" stroke="#9aa3b2" strokeWidth=".7" />
      <path d="M206,53L218,53L218,67L206,67Z" fill="#20242c" />
      <path d="M134,60m-11,0a11,11 0 1,0 22,0a11,11 0 1,0 -22,0" fill="url(#dijb)" stroke="#9aa3b2" strokeWidth=".7" />
      <circle cx="134" cy="60" r="5" fill="#20242c" />
    </g>
  </svg>
);

const Auto = Limuzina;

export const VEH = { auto: Auto, motor: Motor, kamion: Kamion, dijelovi: Dijelovi, oldtimer: Oldtimer, brod: Brod,
  limuzina: Limuzina, karavan: Karavan, hatchback: Hatchback, kabriolet: Kabriolet, coupe: Coupe, suv: Suv, van: Van, pickup: Pickup };

export const Vehicle = ({ k }) => { const C = VEH[k] || Auto; return <C />; };
