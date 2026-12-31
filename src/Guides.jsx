// Savjeti za kupce i prodavače: kratki vodiči (vlastiti tekstovi)
import { Ic } from "./icons.jsx";

export const GUIDES = [
  { slug: "cijena", icon: "tag", title: "Kako odrediti cijenu", lead: "Cijena koja privuče kupce, a ne podcijeni vozilo.", parts: [
    ["Kreni od sličnih oglasa", "U pretrazi postavi istu marku, model, godište i sličnu kilometražu. Pogledaj barem pet do deset oglasa i gledaj raspon cijena, ne najjeftiniji ni najskuplji primjer."],
    ["Uračunaj stanje i opremu", "Servisna knjiga, mali broj vlasnika, dodatni komplet guma i bogatija oprema opravdavaju višu cijenu. Vidljiva oštećenja, istrošene gume ili skori veliki servis spuštaju je."],
    ["Kilometraža prema godištu", "Prosjek je oko 15.000 do 20.000 km godišnje. Vozilo s osjetno više kilometara obično se prodaje ispod prosjeka, a ono s manje iznad."],
    ["Ostavi malo prostora", "Većina kupaca pregovara. Postavi cijenu nešto iznad iznosa koji si spreman prihvatiti, ali pretjerana cijena znači malo poziva."],
    ["Prati odaziv", "Ako nakon tjedan-dva nema upita, cijena je vjerojatno previsoka ili oglas nema dovoljno fotografija i podataka. Snižena cijena na Vozi.hr prikazuje se kupcima kao sniženje."],
  ] },
  { slug: "fotografije", icon: "camera", title: "Kako fotografirati vozilo", lead: "Dobre fotografije su pola prodaje.", parts: [
    ["Operi vozilo i očisti unutrašnjost", "Čisto vozilo izgleda održavano. Izvadi stvari iz kabine i prtljažnika."],
    ["Pazi na svjetlo i pozadinu", "Najbolje je fotografirati po danu, u hladu ili po oblačnom vremenu. Izbjegavaj jako sunce, noć i neurednu pozadinu."],
    ["Snimi sve što kupca zanima", "Prednja i stražnja strana, obje bočne, dijagonalno sprijeda i straga, prednja i stražnja sjedala, upravljačka ploča s kilometražom, motor, prtljažnik i gume."],
    ["Ne skrivaj nedostatke", "Ogrebotine i oštećenja fotografiraj izbliza. Kupac će ih ionako vidjeti, a iskrenost gradi povjerenje i štedi vrijeme."],
    ["Prva slika je najvažnija", "Ona se vidi u rezultatima pretrage. Odaberi najljepšu dijagonalnu fotografiju cijelog vozila i povuci je na prvo mjesto."],
  ] },
  { slug: "dokumenti", icon: "edit", title: "Dokumenti za kupoprodaju", lead: "Što pripremiti kad se dogovorite.", parts: [
    ["Kupoprodajni ugovor", "Napišite ugovor u dva primjerka: podaci o kupcu i prodavaču, marka, model, broj šasije (VIN), kilometraža, cijena, datum i potpisi."],
    ["Dokumenti vozila", "Prodavač predaje prometnu dozvolu, servisnu knjigu i sve ključeve. Provjeri da se broj šasije u prometnoj dozvoli podudara s brojem na vozilu."],
    ["Prijenos vlasništva", "Promjena vlasnika obavlja se na stanici za tehnički pregled. Kupac treba osobnu iskaznicu, ugovor, prometnu dozvolu i policu obveznog osiguranja."],
    ["Porez i troškovi", "Prije kupnje provjeri na stranicama Porezne uprave i stanice za tehnički pregled koje se pristojbe i porezi trenutačno plaćaju pri promjeni vlasnika."],
    ["Uplata", "Za veće iznose bolja je uplata na račun nego gotovina. Ne plaćaj ništa unaprijed prije nego što vidiš vozilo i dokumente."],
  ] },
  { slug: "pregled", icon: "gauge", title: "Pregled i probna vožnja", lead: "Na što paziti prije kupnje.", parts: [
    ["Dođi po danu", "Pregled obavi po danu i na suhom, kad se lakše vide razlike u boji, udubljenja i curenja."],
    ["Karoserija i gume", "Provjeri razmake između dijelova karoserije, razlike u nijansi laka, hrđu ispod vrata i blatobrana te jednoliko trošenje guma."],
    ["Motor i hladni start", "Zamoli da se motor ne pali prije tvog dolaska. Hladni start otkriva najviše: slušaj neobične zvukove i gledaj dim iz ispuha."],
    ["Probna vožnja", "Vozi barem 15 minuta, gradom i otvorenom cestom. Provjeri kočnice, mjenjač, spojku, upravljanje i rade li sva svjetla, klima i elektronika."],
    ["Stručni pregled", "Za skuplja vozila isplati se pregled u neovisnom servisu ili ovlaštenom servisu te marke. Ozbiljan prodavač to neće odbiti."],
  ] },
  { slug: "prijevare", icon: "shield", title: "Kako izbjeći prijevaru", lead: "Znakovi upozorenja i sigurna kupnja.", parts: [
    ["Cijena koja je predobra", "Vozilo znatno jeftinije od sličnih oglasa najčešći je mamac. Budi posebno oprezan ako prodavač žuri."],
    ["Nikad ne plaćaj unaprijed", "Ne šalji kaparu, troškove dostave ni carine za vozilo koje nisi vidio. Prevaranti često tvrde da su u inozemstvu."],
    ["Dogovor uživo", "Vozilo pogledaj uživo i na adresi prodavača ili na javnom mjestu. Ako prodavač izbjegava susret, odustani."],
    ["Provjeri dokumente i VIN", "Ime u prometnoj dozvoli treba se slagati s osobom koja prodaje, a broj šasije s brojem na vozilu."],
    ["Pazi na sumnjive poveznice", "Ne upisuj podatke kartice ni lozinke na stranicama koje ti prodavač pošalje. Vozi.hr nikad ne traži plaćanje za kupnju vozila."],
    ["Prijavi sumnjiv oglas", "Na svakom oglasu i u svakom razgovoru postoji gumb Prijavi. Pregledavamo svaku prijavu."],
  ] },
];

export function Guides({ slug, go, back }) {
  const g = GUIDES.find(x => x.slug === slug);
  if (!g) return <>
    <div className="hd"><div className="top"><button className="ib" aria-label="Natrag" onClick={back}><Ic n="back" /></button><div style={{ fontWeight: 700, fontSize: 18 }}>Savjeti</div><span style={{ width: 40 }} /></div></div>
    <div className="wrap gd"><p className="gd-l">Kratki vodiči koji pomažu kupiti ili prodati vozilo sigurno i po poštenoj cijeni.</p>
      <div className="gd-list">{GUIDES.map(x => <button key={x.slug} onClick={() => go("savjeti", x.slug)}><span className="gi"><Ic n={x.icon} s={20} /></span><span><b>{x.title}</b><small>{x.lead}</small></span><Ic n="arrow" s={17} /></button>)}</div></div>
  </>;
  const i = GUIDES.indexOf(g), nx = GUIDES[(i + 1) % GUIDES.length];
  return <>
    <div className="hd"><div className="top"><button className="ib" aria-label="Natrag" onClick={back}><Ic n="back" /></button><div style={{ fontWeight: 700, fontSize: 18 }}>Savjeti</div><span style={{ width: 40 }} /></div></div>
    <article className="wrap gd"><nav className="crumb"><a onClick={() => go("home")}>Početna</a>›<a onClick={() => go("savjeti")}>Savjeti</a>›<span>{g.title}</span></nav>
      <h1>{g.title}</h1><p className="gd-l">{g.lead}</p>
      {g.parts.map(([h, t], k) => <section key={h}><h2><em>{k + 1}</em>{h}</h2><p>{t}</p></section>)}
      <button className="gd-nx" onClick={() => go("savjeti", nx.slug)}><small>Sljedeći savjet</small><b>{nx.title}</b><Ic n="arrow" s={18} /></button>
    </article>
  </>;
}

export const GUIDE_CSS = `
.gd{padding:14px 14px 30px}.wide .gd{padding-left:0;padding-right:0;max-width:760px}.gd h1{font-size:var(--fs-xl);margin:6px 0 4px;letter-spacing:-.3px}.gd-l{color:var(--mut);margin:0 0 16px;font-size:var(--fs-md)}
.gd section{background:#fff;border-radius:16px;padding:14px 16px;margin-bottom:10px}.gd h2{font-size:var(--fs-md);margin:0 0 6px;display:flex;align-items:center;gap:10px}.gd h2 em{font-style:normal;flex:none;width:26px;height:26px;border-radius:50%;background:var(--brand);color:#fff;font-size:var(--fs-sm);display:flex;align-items:center;justify-content:center}.gd section p{margin:0;line-height:1.55;font-size:var(--fs-sm)}
.gd-list{display:grid;gap:10px}.gd-list button{display:flex;align-items:center;gap:12px;border:0;background:#fff;border-radius:16px;padding:14px;text-align:left;font:inherit;color:inherit;cursor:pointer}.gd-list .gi{width:40px;height:40px;border-radius:12px;background:#eef2ff;color:var(--brand);display:flex;align-items:center;justify-content:center;flex:none}.gd-list span:nth-child(2){flex:1}.gd-list b{display:block}.gd-list small{color:var(--mut);font-size:var(--fs-sm)}.gd-list>button>svg{color:var(--mut)}
.gd-nx{display:grid;grid-template-columns:1fr auto;width:100%;border:0;background:var(--ink);color:#fff;border-radius:16px;padding:14px 16px;text-align:left;font:inherit;cursor:pointer;margin-top:6px}.gd-nx small{opacity:.7;grid-column:1}.gd-nx b{grid-column:1}.gd-nx svg{grid-row:1/3;grid-column:2;align-self:center;color:var(--lime)}
.crumb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:var(--fs-sm);color:var(--mut)}.crumb a{color:var(--brand);cursor:pointer;font-weight:600}.crumb span{color:inherit}
html.dark .gd h1,html.dark .gd h2{color:#eef0f6}html.dark .gd section,html.dark .gd-list button{background:var(--dk-surface)}html.dark .gd-list .gi{background:#262c45;color:var(--dk-accent)}html.dark .crumb a{color:var(--dk-accent)}
`;
