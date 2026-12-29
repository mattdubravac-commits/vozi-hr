// Zajednički podaci i pomoćne funkcije
export const CATS = [[1,"🚗","Osobni automobili","auto"],[2,"🏍️","Motori","motor"],[3,"🚛","Gospodarska vozila","kamion"],[4,"🔧","Dijelovi i oprema","dijelovi"],[5,"🏎️","Oldtimeri","oldtimer"],[6,"⛵","Nautika","brod"]];
// Vrste karoserije (samo za osobne automobile)
export const BODY = [["limuzina","Limuzina"],["karavan","Karavan"],["hatchback","Hatchback"],["suv","SUV / Terenac"],["coupe","Sportski / Coupé"],["kabriolet","Kabriolet / Roadster"],["van","Monovolumen / Kombi"],["pickup","Pick-up"]];
export const BN = Object.fromEntries(BODY);
export const eur = n => Number(n).toLocaleString("hr-HR") + " €";
export const resize = f => new Promise(r => { const i = new Image(); i.onload = () => { const s = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = i.width * s; c.height = i.height * s; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); r(c.toDataURL("image/jpeg", 0.72)); }; i.onerror = () => r(null); i.src = URL.createObjectURL(f); });
export const FUELS = ["Dizel", "Benzin", "Hibrid", "Električni", "Plin"];
export const GEARS = ["Ručni", "Automatik"];
export const MAKES = ["Abarth","Alfa Romeo","Aston Martin","Audi","Bentley","BMW","BYD","Cadillac","Chevrolet","Chrysler","Citroën","Cupra","Dacia","Daewoo","Daihatsu","Dodge","DS","Ferrari","Fiat","Ford","Honda","Hyundai","Infiniti","Isuzu","Iveco","Jaguar","Jeep","Kia","Lada","Lamborghini","Lancia","Land Rover","Lexus","Lotus","Maserati","Mazda","Mercedes-Benz","MG","Mini","Mitsubishi","Nissan","Opel","Peugeot","Porsche","Renault","Rolls-Royce","Rover","Saab","Seat","Škoda","Smart","SsangYong","Subaru","Suzuki","Tesla","Toyota","Volkswagen","Volvo","Zastava",
  "Aprilia","Benelli","Ducati","Harley-Davidson","Husqvarna","Kawasaki","KTM","Piaggio","Royal Enfield","Triumph","Vespa","Yamaha",
  "DAF","MAN","Scania","Bayliner","Beneteau","Jeanneau","Quicksilver","Sea Ray"];

// Marke po kategoriji (prve su "Top marke")
export const TOP_MAKES = {
  1: ["Audi", "BMW", "Ford", "Mercedes-Benz", "Opel", "Peugeot", "Renault", "Škoda", "Toyota", "Volkswagen"],
  2: ["BMW", "Honda", "Kawasaki", "KTM", "Piaggio", "Suzuki", "Yamaha"],
  3: ["DAF", "Iveco", "MAN", "Mercedes-Benz", "Renault", "Scania", "Volvo"],
  5: ["Alfa Romeo", "Fiat", "Mercedes-Benz", "Volkswagen", "Zastava"],
  6: ["Bayliner", "Beneteau", "Jeanneau", "Quicksilver", "Sea Ray"],
};
export const OTHER_MAKES = {
  1: ["Abarth", "Alfa Romeo", "Aston Martin", "Bentley", "BYD", "Cadillac", "Chevrolet", "Chrysler", "Citroën", "Cupra", "Dacia", "Daewoo", "Daihatsu", "Dodge", "DS", "Ferrari", "Fiat", "Honda", "Hyundai", "Infiniti", "Isuzu", "Jaguar", "Jeep", "Kia", "Lada", "Lamborghini", "Lancia", "Land Rover", "Lexus", "Lotus", "Maserati", "Mazda", "MG", "Mini", "Mitsubishi", "Nissan", "Porsche", "Rolls-Royce", "Rover", "Saab", "Seat", "Smart", "SsangYong", "Subaru", "Suzuki", "Tesla", "Volvo", "Zastava"],
  2: ["Aprilia", "Benelli", "Ducati", "Harley-Davidson", "Husqvarna", "Royal Enfield", "Tomos", "Triumph", "Vespa"],
  3: ["Citroën", "Fiat", "Ford", "Isuzu", "Mitsubishi", "Nissan", "Opel", "Peugeot", "Toyota", "Volkswagen"],
  5: ["Austin", "BMW", "Cadillac", "Chevrolet", "Citroën", "Ford", "Jaguar", "Lancia", "Opel", "Peugeot", "Porsche", "Renault", "Trabant"],
  6: ["Elan", "Galeon", "Princess", "Sunseeker", "Tomos", "Yamaha"],
};
export const MODELS = {
  "Audi": ["A1", "A3", "A4", "A4 Allroad", "A5", "A6", "A6 Allroad", "A7", "A8", "e-tron", "Q2", "Q3", "Q4 e-tron", "Q5", "Q7", "Q8", "RS3", "RS4", "RS5", "RS6", "S3", "S4", "S5", "TT"],
  "BMW": ["Serija 1", "Serija 2", "Serija 3", "Serija 4", "Serija 5", "Serija 6", "Serija 7", "Serija 8", "i3", "i4", "iX", "M2", "M3", "M4", "M5", "X1", "X2", "X3", "X4", "X5", "X6", "X7", "Z4"],
  "Citroën": ["Berlingo", "C1", "C3", "C3 Aircross", "C4", "C4 Picasso", "C5", "C5 Aircross", "DS3", "Jumper", "Jumpy"],
  "Dacia": ["Dokker", "Duster", "Jogger", "Lodgy", "Logan", "Sandero", "Spring"],
  "Fiat": ["500", "500L", "500X", "Bravo", "Doblo", "Ducato", "Grande Punto", "Panda", "Punto", "Stilo", "Tipo"],
  "Ford": ["B-Max", "C-Max", "EcoSport", "Fiesta", "Focus", "Galaxy", "Ka", "Kuga", "Mondeo", "Mustang", "Puma", "Ranger", "S-Max", "Transit"],
  "Honda": ["Accord", "Civic", "CR-V", "HR-V", "Jazz"],
  "Hyundai": ["i10", "i20", "i30", "i40", "Ioniq", "Kona", "Santa Fe", "Tucson"],
  "Kia": ["Ceed", "EV6", "Niro", "Picanto", "Rio", "Sorento", "Soul", "Sportage", "Stonic", "XCeed"],
  "Mazda": ["2", "3", "5", "6", "CX-3", "CX-30", "CX-5", "CX-60", "MX-5"],
  "Mercedes-Benz": ["A-Klasa", "B-Klasa", "C-Klasa", "CLA", "CLS", "E-Klasa", "G-Klasa", "GLA", "GLB", "GLC", "GLE", "GLS", "S-Klasa", "Sprinter", "Vito", "V-Klasa"],
  "Mini": ["Clubman", "Cooper", "Countryman", "One", "Paceman"],
  "Nissan": ["Juke", "Leaf", "Micra", "Navara", "Note", "Qashqai", "X-Trail"],
  "Opel": ["Adam", "Astra", "Combo", "Corsa", "Crossland", "Grandland", "Insignia", "Meriva", "Mokka", "Vectra", "Vivaro", "Zafira"],
  "Peugeot": ["106", "107", "108", "206", "207", "208", "2008", "301", "307", "308", "3008", "407", "508", "5008", "Partner", "Rifter"],
  "Porsche": ["911", "Boxster", "Cayenne", "Cayman", "Macan", "Panamera", "Taycan"],
  "Renault": ["Captur", "Clio", "Espace", "Kadjar", "Kangoo", "Laguna", "Megane", "Scenic", "Talisman", "Trafic", "Twingo", "Zoe"],
  "Seat": ["Alhambra", "Arona", "Ateca", "Ibiza", "Leon", "Tarraco", "Toledo"],
  "Škoda": ["Citigo", "Enyaq", "Fabia", "Kamiq", "Karoq", "Kodiaq", "Octavia", "Rapid", "Roomster", "Scala", "Superb", "Yeti"],
  "Suzuki": ["Ignis", "Jimny", "S-Cross", "Swift", "SX4", "Vitara"],
  "Tesla": ["Model 3", "Model S", "Model X", "Model Y"],
  "Toyota": ["Auris", "Avensis", "Aygo", "C-HR", "Corolla", "Hilux", "Land Cruiser", "Prius", "RAV4", "Yaris", "Yaris Cross"],
  "Volkswagen": ["Arteon", "Caddy", "Golf", "Golf Variant", "ID.3", "ID.4", "Passat", "Passat Variant", "Polo", "Sharan", "T-Cross", "T-Roc", "Tiguan", "Touareg", "Touran", "Transporter", "Up!"],
  "Volvo": ["S60", "S90", "V40", "V60", "V90", "XC40", "XC60", "XC90"],
};
export const MONTHS = ["Siječanj", "Veljača", "Ožujak", "Travanj", "Svibanj", "Lipanj", "Srpanj", "Kolovoz", "Rujan", "Listopad", "Studeni", "Prosinac"];
// Dodatni podaci o vozilu
export const COLORS = ["Bijela", "Crna", "Siva", "Srebrna", "Plava", "Crvena", "Zelena", "Smeđa", "Bež", "Žuta", "Narančasta", "Ljubičasta", "Zlatna", "Ostalo"];
// Oprema po skupinama (stari nazivi su zadržani da postojeći oglasi ostanu ispravni)
export const EQUIP = [
  ["Sigurnost", ["ABS", "ESP", "Bočni zračni jastuci", "Automatsko kočenje u nuždi", "Pomoć pri održavanju trake", "Mrtvi kut", "Prepoznavanje prometnih znakova", "Senzor za kišu", "Parkirni senzori", "Kamera za vožnju unatrag", "Kamera 360°", "ISOFIX", "Alarm"]],
  ["Udobnost", ["Klima", "Automatska klima", "Tempomat", "Adaptivni tempomat", "Grijana sjedala", "Ventilirana sjedala", "Kožna sjedala", "Električno podesiva sjedala", "Grijani upravljač", "Električni prozori", "Keyless ulaz", "Start-stop sustav", "Električni prtljažnik"]],
  ["Multimedija", ["Navigacija", "Bluetooth", "Apple CarPlay / Android Auto", "Digitalni instrumenti", "Head-up zaslon", "Putno računalo", "Premium ozvučenje", "Bežično punjenje mobitela"]],
  ["Svjetla i vanjština", ["LED svjetla", "Xenon svjetla", "Matrix svjetla", "Svjetla za maglu", "Alu felge", "Krovni prozor", "Panoramski krov", "Krovni nosači", "Zatamnjena stakla"]],
  ["Praktičnost", ["Kuka za vuču", "Zimske gume", "4x4 pogon", "Rezervni kotač", "Sklopiva stražnja sjedala"]],
];
export const EQ_GROUP = Object.fromEntries(EQUIP.flatMap(([g, l]) => l.map(x => [x, g])));
export const DRIVES = ["Prednji", "Stražnji", "4x4"];
export const WAR = [[0, "Bez"], [3, "3 mj"], [6, "6 mj"], [12, "12 mj"], [24, "24 mj"], [36, "36 mj"]];
export const warText = m => m >= 12 ? `${m / 12} ${m === 12 ? "godina" : m < 60 ? "godine" : "godina"}` : `${m} mj.`;
// Županije za gradove s popisa
const ZUP = { "Grad Zagreb": ["Zagreb"], "Zagrebačka": ["Samobor", "Velika Gorica", "Zaprešić"], "Splitsko-dalmatinska": ["Split", "Kaštela", "Makarska", "Sinj", "Solin", "Trogir"], "Primorsko-goranska": ["Rijeka", "Krk", "Opatija"], "Osječko-baranjska": ["Osijek", "Đakovo"], "Zadarska": ["Zadar"], "Istarska": ["Pula", "Poreč", "Rovinj", "Umag"], "Karlovačka": ["Karlovac"], "Varaždinska": ["Varaždin"], "Šibensko-kninska": ["Šibenik", "Knin", "Vodice"], "Dubrovačko-neretvanska": ["Dubrovnik", "Metković"], "Sisačko-moslavačka": ["Sisak", "Kutina"], "Bjelovarsko-bilogorska": ["Bjelovar"], "Vukovarsko-srijemska": ["Vinkovci", "Vukovar"], "Međimurska": ["Čakovec"], "Koprivničko-križevačka": ["Koprivnica", "Križevci"], "Brodsko-posavska": ["Slavonski Brod", "Nova Gradiška"], "Požeško-slavonska": ["Požega"], "Virovitičko-podravska": ["Virovitica"], "Ličko-senjska": ["Gospić"] };
const CZ = Object.fromEntries(Object.entries(ZUP).flatMap(([z, l]) => l.map(c => [c, z])));
export const county = c => { const z = CZ[c]; return !z ? "" : z === "Grad Zagreb" ? z : z + " županija"; };
// Čitljiva adresa oglasa: /oglas/skoda-octavia-2022-osijek-<id>
export const slugify = t => String(t || "").toLowerCase().replace(/[čć]/g, "c").replace(/đ/g, "d").replace(/š/g, "s").replace(/ž/g, "z").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
export const adSlug = a => slugify([a.make, a.model, a.year, a.city].filter(Boolean).join(" "));
export const KS = kw => Math.round(kw * 1.35962);

// Provjera nove lozinke: barem 8 znakova, slovo i broj, nije s popisa najčešćih
const WEAK = ["12345678", "123456789", "1234567890", "password", "password1", "lozinka1", "lozinka123", "qwertz12", "qwerty12", "qwerty123", "abc12345", "11111111", "00000000", "iloveyou1", "zagreb123", "hrvatska1", "vozi1234", "automobil1"];
export const pwCheck = p => p.length < 8 ? "Lozinka mora imati barem 8 znakova." : !/\p{L}/u.test(p) || !/\d/.test(p) ? "Lozinka mora sadržavati barem jedno slovo i jedan broj." : WEAK.includes(p.toLowerCase()) ? "Ova lozinka je previše česta. Odaberi drugu." : "";
export const pwScore = p => !p ? 0 : pwCheck(p) ? 1 : (p.length >= 12) + /[A-ZČĆŽŠĐ]/.test(p) + /[^\p{L}\d]/u.test(p) >= 2 ? 3 : 2;

// Kvaliteta oglasa: ocjena 0–100 i savjeti što dodati (korak = korak obrasca na kojem se to upisuje)
// o: { cat, photos (broj), km, desc, vin, kw, color, equip (broj), body, stanje (bool) }
export const adQuality = o => {
  const parts = +o.cat === 4, car = +o.cat === 1, tips = []; let s = 0;
  const add = (pts, max, t, step) => { s += pts; if (pts < max) tips.push({ t, step, w: max - pts }); };
  const n = o.photos || 0;
  add(n >= 8 ? 30 : n >= 5 ? 25 : n >= 3 ? 18 : n ? 10 : 0, 30, n ? `Dodaj još fotografija (imaš ${n}, preporuka 8 ili više: sve strane, unutrašnjost, motor, kilometraža)` : "Dodaj fotografije – oglasi bez slika gotovo se ne otvaraju", 2);
  const d = (o.desc || "").trim().length;
  add(d >= 200 ? 20 : d >= 80 ? 12 : d ? 5 : 0, 20, d ? "Napiši duži opis: stanje, servisi, što je zamijenjeno, razlog prodaje" : "Dodaj opis – kupci žele znati stanje i povijest vozila", 2);
  if (parts) s += 30; else {
    add(+o.km ? 10 : 0, 10, "Upiši kilometražu", 0);
    add(o.vin ? 10 : 0, 10, "Upiši broj šasije (VIN) – kupci više vjeruju oglasima s VIN-om", 1);
    add(+o.kw ? 5 : 0, 5, "Upiši snagu motora", 1);
    add(o.stanje ? 5 : 0, 5, "Označi stanje (servisna knjiga, garažiran, nije udaren)", 1);
  }
  add(o.color ? 5 : 0, 5, "Odaberi boju", 1);
  add(car ? (o.body ? 5 : 0) : 5, 5, "Odaberi vrstu karoserije", 1);
  add(parts ? 10 : (o.equip >= 3 ? 10 : o.equip ? 5 : 0), 10, "Označi opremu (klima, navigacija, senzori…) – po njoj se filtrira", 1);
  return { score: Math.min(100, s), tips: tips.sort((a, b) => b.w - a.w) };
};
export const qOfAd = a => { const d = a.details || {}; return adQuality({ cat: a.cat, photos: (a.photos || []).length, km: a.km, desc: a.desc ?? a.descr, vin: d.vin, kw: d.kw, color: d.color, equip: (a.equip || []).length, body: a.body, stanje: d.service || d.garage || d.noacc }); };

// Pretraga bez obzira na dijakritiku: "skoda" nalazi "Škoda", "dakovo" nalazi "Đakovo"
export const fold = s => String(s ?? "").toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// Ako upit ima dijakritiku (npr. "Š"), traži baš to slovo; inače ignorira kvačice
export const matches = (text, q) => { q = String(q ?? "").trim(); if (!q) return true; const f = fold(q); if (!fold(text).includes(f)) return false; const lq = q.toLowerCase(); return lq === f || String(text ?? "").toLowerCase().includes(lq); };
// Svaka upisana riječ mora biti početak neke riječi u tekstu ("s" -> Saab, Seat, Škoda; "land rov" -> Land Rover; "golf 7" -> Golf 7)
const word1 = (text, q) => { const f = fold(q), lq = q.toLowerCase(), ws = String(text ?? "").split(/[\s\-/,]+/); return ws.some(w => fold(w).startsWith(f)) && (lq === f || ws.some(w => w.toLowerCase().startsWith(lq))); };
export const startsWord = (text, q) => String(q ?? "").trim().split(/\s+/).filter(Boolean).every(t => word1(text, t));
