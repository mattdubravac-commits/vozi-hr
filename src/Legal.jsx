// Politika privatnosti i Uvjeti korištenja
const OWNER = "Mato Dubravac", MAIL = "info@vozi.hr", DATE = "22. prosinca 2026.";
const M = () => <a href={"mailto:" + MAIL}>{MAIL}</a>;

export const LEGAL_CSS = `.legal{padding:18px 18px 110px;max-width:760px;margin:0 auto;line-height:1.6;font-size:var(--fs-md);color:#2b3142}.legal h2{font-size:var(--fs-lg);margin:24px 0 6px;color:var(--ink)}.legal p{margin:0 0 10px}.legal ul{margin:0 0 10px;padding-left:20px}.legal li{margin-bottom:4px}.legal a{color:var(--brand);font-weight:600}.legal .upd{font-size:var(--fs-sm);color:#7a8194;margin-bottom:6px}
html.dark .legal{color:#c9cede}html.dark .legal h2{color:#fff}html.dark .legal a{color:var(--lime)}html.dark .legal .upd{color:#7d8399}`;

export const Privacy = () => (<div className="legal">
  <p className="upd">Vrijedi od {DATE}</p>
  <p>Ova politika objašnjava koje osobne podatke Vozi.hr prikuplja, zašto i koja su tvoja prava.</p>
  <h2>1. Tko obrađuje podatke</h2>
  <p>Voditelj obrade je {OWNER}, kontakt: <M />.</p>
  <h2>2. Koje podatke prikupljamo</h2>
  <ul>
    <li><b>Račun:</b> korisničko ime, email adresa, broj telefona i lozinka. Lozinka se sprema šifrirana i nitko je ne može pročitati.</li>
    <li><b>Oglasi:</b> podaci o vozilu, cijena, grad, opis, fotografije i kontakt telefon koje sam upišeš.</li>
    <li><b>Favoriti:</b> popis oglasa koje spremiš.</li>
    <li><b>Poruke:</b> poruke koje razmijeniš s drugim korisnicima o oglasima. Vide ih samo sudionici razgovora. Iz razgovora računamo i koliko brzo prodavač obično odgovara (prikazuje se samo okvirno, npr. „u roku od nekoliko sati”).</li>
    <li><b>Plaćanja:</b> ako platiš isticanje oglasa ili paket za autokuće, bilježimo datum, iznos, način plaćanja, oglas i ime platitelja. To vidi samo administrator.</li>
    <li><b>Pregledi:</b> broj pregleda oglasa po danima, bez podataka o tome tko je oglas pogledao.</li>
    <li><b>Blokirani korisnici:</b> popis korisnika koje si blokirao u porukama.</li>
    <li><b>Ocjene prodavača:</b> zvjezdice i komentar koje ostaviš prodavaču javno se prikazuju uz tvoje korisničko ime. Ocjenu možeš obrisati kad god želiš.</li>
    <li><b>Klikovi na kontakt:</b> brojimo koliko je puta u oglasu dodirnuto „Nazovi” i „Pošalji poruku”, bez podataka o tome tko je kliknuo, da bi prodavač vidio statistiku oglasa.</li>
    <li><b>Prijave:</b> kad prijaviš oglas ili korisnika, spremamo razlog i opis. Vidi ih samo administrator, a prijavljeni ne zna tko ga je prijavio.</li>
    <li><b>Poslovni račun:</b> ako ga uključiš, javno prikazujemo naziv tvrtke, logo, adresu, radno vrijeme i web stranicu koje upišeš.</li>
    <li><b>Potvrda telefona:</b> ako potvrdiš broj SMS kodom, uz tvoje ime piše „Potvrđen broj telefona“. SMS šalje Supabase preko svog pružatelja SMS usluge.</li>
    <li><b>Statistika posjeta:</b> bez kolačića i bez IP adrese bilježimo koje su stranice otvorene, s koje stranice je posjetitelj došao i je li s mobitela. Za to koristimo nasumični broj sesije, koji se briše kad zatvoriš preglednik.</li>
  </ul>
  <h2>3. Zašto ih koristimo</h2>
  <p>Podatke koristimo samo da bi aplikacija radila: za prijavu, objavu i uređivanje oglasa, spremanje favorita, slanje poruka te da te kupci mogu kontaktirati. Pravna osnova je izvršenje usluge koju si zatražio otvaranjem računa (čl. 6. st. 1. t. (b) GDPR-a). Ne šaljemo reklamne poruke.</p>
  <h2>4. Što je javno vidljivo</h2>
  <p>U tvojim oglasima svi posjetitelji vide korisničko ime, grad, fotografije, opis i telefon iz oglasa. Tvoja email adresa nije javna. Ostale podatke ne prikazujemo.</p>
  <h2>5. Kome dajemo podatke</h2>
  <p>Podatke ne prodajemo niti ih dajemo trećima za oglašavanje. Koristimo pružatelje usluga koji ih obrađuju u naše ime:</p>
  <ul>
    <li><b>Supabase</b> – baza podataka, prijava i spremanje fotografija,</li>
    <li><b>Netlify</b> – posluživanje stranice.</li>
  </ul>
  <p>Ti pružatelji mogu imati poslužitelje izvan EU; u tom slučaju prijenos se temelji na standardnim ugovornim klauzulama Europske komisije.</p>
  <h2>6. Koliko dugo čuvamo podatke</h2>
  <p>Podatke čuvamo dok imaš račun. Zapise o plaćanjima čuvamo i nakon brisanja računa onoliko dugo koliko to propisuju računovodstveni i porezni propisi. Oglas možeš obrisati kad god želiš i tada se briše iz baze. Istekli oglas koji ne obnoviš u roku od 6 mjeseci automatski se briše zajedno s fotografijama. Račun možeš sam obrisati u Profilu (Obriši račun): tada se odmah brišu račun, svi tvoji oglasi, fotografije, favoriti i razgovori. Ako to ne možeš sam, javi nam se i obrisat ćemo ga u roku od 30 dana.</p>
  <h2>7. Kolačići i spremanje na uređaju</h2>
  <p>Ne koristimo kolačiće za praćenje, analitiku ni oglašavanje. U memoriji preglednika (localStorage) spremamo samo podatke o prijavi, da ostaneš prijavljen, i odabranu temu (svijetla ili tamna). To je nužno za rad aplikacije i ne traži pristanak.</p>
  <h2>8. Tvoja prava</h2>
  <p>Imaš pravo na pristup svojim podacima, ispravak, brisanje, ograničenje obrade, prenosivost i prigovor. Račun možeš obrisati sam u Profilu. Za sve ostalo javi se na <M />. Odgovorit ćemo najkasnije u roku od mjesec dana.</p>
  <p>Ako smatraš da su ti prava povrijeđena, možeš podnijeti pritužbu Agenciji za zaštitu osobnih podataka (AZOP), <a href="https://azop.hr" target="_blank" rel="noreferrer">azop.hr</a>.</p>
  <h2>9. Izmjene</h2>
  <p>Ako promijenimo ovu politiku, novi datum pisat će na vrhu, a o većim promjenama obavijestit ćemo te emailom.</p>
</div>);

export const Terms = () => (<div className="legal">
  <p className="upd">Vrijede od {DATE}</p>
  <h2>1. O usluzi</h2>
  <p>Vozi.hr je besplatna platforma za oglase vozila, dijelova i opreme. Uslugu pruža {OWNER} (<M />). Otvaranjem računa prihvaćaš ove uvjete.</p>
  <h2>2. Račun</h2>
  <ul>
    <li>Moraš imati najmanje 18 godina.</li>
    <li>Podaci koje upišeš moraju biti točni, a broj telefona tvoj.</li>
    <li>Odgovoran si za čuvanje svoje lozinke i za sve što se objavi s tvog računa.</li>
  </ul>
  <h2>3. Pravila za oglase</h2>
  <ul>
    <li>Oglašavaj samo vozila i dijelove koje imaš pravo prodati.</li>
    <li>Podaci (godina, kilometraža, stanje, cijena) moraju biti istiniti i odgovarati vozilu na fotografijama.</li>
    <li>Koristi vlastite fotografije ili one za koje imaš dopuštenje.</li>
    <li>Jedno vozilo – jedan oglas. Kad prodaš vozilo, označi oglas kao prodan ili ga obriši.</li>
    <li>Oglas je aktivan 60 dana. Nakon toga ga kupci ne vide dok ga ne obnoviš u Moj profil. Oglas koji nije obnovljen 6 mjeseci nakon isteka automatski se briše zajedno s fotografijama (razgovori o njemu ostaju).</li>
    <li>Zabranjeni su lažni oglasi, ukradena vozila, prijevare, uvredljiv sadržaj i oglasi koji nisu vezani uz vozila.</li>
  </ul>
  <h2>4. Kupoprodaja</h2>
  <p>Vozi.hr samo povezuje kupce i prodavače i nije strana u kupoprodaji. Ne provjeravamo vozila niti jamčimo za točnost oglasa. Prije kupnje pregledaj vozilo i dokumente uživo i nikad ne plaćaj unaprijed.</p>
  <h2>5. Uklanjanje sadržaja</h2>
  <p>Možemo bez najave ukloniti oglas ili ugasiti račun koji krši ove uvjete. Sumnjiv oglas ili korisnika prijavi gumbom „Prijavi“ ili na <M />.</p>
  <p><b>Istaknuti oglasi</b> označeni su oznakom „Istaknuto“ i prikazuju se na vrhu popisa, a oglasi „Na naslovnici“ i na početnoj stranici. Isticanje i paketi za autokuće naplaćuju se prema cjeniku objavljenom na stranici Cjenik (vozi-hr.netlify.app/cjenik). Plaćeno isticanje traje do isteka plaćenog razdoblja; ako se oglas ukloni zbog kršenja ovih uvjeta, plaćeni iznos se ne vraća. Poslovni računi (autokuće) označeni su oznakom „Autokuća“ i odgovorni su za točnost podataka o tvrtki.</p>
  <h2>6. Odgovornost</h2>
  <p>Trudimo se da usluga radi bez prekida, ali ne odgovaramo za štetu nastalu zbog privremene nedostupnosti, gubitka podataka ili dogovora između korisnika, osim ako je prouzročena namjerno ili krajnjom nepažnjom.</p>
  <h2>7. Izmjene i mjerodavno pravo</h2>
  <p>Uvjete možemo mijenjati; novi datum pisat će na vrhu. Na ove uvjete primjenjuje se pravo Republike Hrvatske.</p>
  <p>Kako postupamo s osobnim podacima piše u Politici privatnosti.</p>
</div>);
