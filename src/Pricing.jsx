// Cjenik: isticanje oglasa i paketi za autokuće
import { Ic } from "./icons.jsx";

export const PRICES = { feat: { price: "3,99 €", days: 30 }, show: { price: "9,99 €", days: 14 } };
export const DEALER_FREE_UNTIL = "31. 3. 2027.";
const MAIL = "info@vozi.hr";
const mail = s => `mailto:${MAIL}?subject=${encodeURIComponent(s)}`;

const Plan = ({ name, price, per, items, cta, href, onClick, hot }) => <div className={"pc" + (hot ? " hot" : "")}>
  {hot && <span className="pc-hot">{hot}</span>}
  <b className="pc-n">{name}</b><div className="pc-p">{price}<small>{per}</small></div>
  <ul>{items.map(x => <li key={x}><Ic n="check" s={15} w={2.8} />{x}</li>)}</ul>
  {href ? <a className="pc-b" href={href}>{cta}</a> : <button className="pc-b" onClick={onClick}>{cta}</button>}
</div>;

export function Pricing({ back, go, need }) {
  return <>
    <div className="hd"><div className="top"><button className="ib" aria-label="Natrag" onClick={back}><Ic n="back" /></button><div style={{ fontWeight: 700, fontSize: 18 }}>Cjenik</div><span style={{ width: 40 }} /></div></div>
    <div className="wrap prc">
      <h1>Cjenik oglasa</h1>
      <p className="prc-l">Objava oglasa za privatne korisnike je besplatna. Plaćaš samo ako želiš da tvoj oglas vidi više kupaca.</p>

      <h2>Privatni korisnici</h2>
      <div className="pcs">
        <Plan name="Besplatni oglas" price="0 €" per="" items={["Do 10 fotografija", "Oglas aktivan 60 dana, besplatna obnova", "Poruke, poziv, WhatsApp i Viber", "Statistika pregleda i kontakata"]} cta="Objavi oglas" onClick={() => need("oglas")} />
        <Plan hot="Najčešći izbor" name="Istaknuti oglas" price={PRICES.feat.price} per={` / ${PRICES.feat.days} dana`} items={["Oznaka „Istaknuto” i istaknut okvir", "Prikaz na vrhu rezultata pretrage", "Više pregleda i upita"]} cta="Istakni oglas" href={mail("Istaknuti oglas")} />
        <Plan name="Na naslovnici" price={PRICES.show.price} per={` / ${PRICES.show.days} dana`} items={["Mjesto u „Istaknuti oglasi” na početnoj stranici", "Oznaka „Istaknuto”", "Najveća vidljivost za brzu prodaju"]} cta="Stavi na naslovnicu" href={mail("Oglas na naslovnici")} />
      </div>

      <h2>Autokuće i trgovci</h2>
      <div className="prc-free"><Ic n="star" s={20} fill="currentColor" /><span><b>Za autokuće sve besplatno do {DEALER_FREE_UNTIL}</b>Otvori poslovni račun i objavi cijelu ponudu bez troška. Nakon toga biraš paket koji ti odgovara, bez automatske naplate.</span></div>
      <div className="pcs">
        <Plan name="Start" price="0 €" per=" / mj." items={["Do 10 aktivnih oglasa", "Stranica autokuće s logom, adresom i radnim vremenom", "Oznaka „Autokuća”"]} cta="Otvori poslovni račun" onClick={() => go("profil")} />
        <Plan hot="Preporuka" name="Pro" price="29 €" per=" / mj." items={["Do 100 aktivnih oglasa", "Uvoz i izvoz oglasa (CSV)", "Statistika pregleda, poziva i poruka", "2 istaknuta oglasa mjesečno"]} cta="Javi se" href={mail("Paket Pro za autokuće")} />
        <Plan name="Premium" price="59 €" per=" / mj." items={["Neograničen broj oglasa", "Sve iz paketa Pro", "6 istaknutih oglasa mjesečno", "Istaknuto mjesto među autokućama na početnoj"]} cta="Javi se" href={mail("Paket Premium za autokuće")} />
      </div>

      <div className="prc-n"><p>Plaćanje karticom uskoro dodajemo. Dotad isticanje i pakete dogovaramo e-poštom na <a href={mail("Cjenik")}>{MAIL}</a>: napiši koji oglas ili paket želiš i javit ćemo ti se s uputama za plaćanje. Oglas ističemo odmah nakon uplate.</p>
        <p>Cijene su informativne i mogu se promijeniti. Promjena ne utječe na već plaćeno isticanje ili paket.</p>
        <button className="lnk2" onClick={() => go("uvjeti")}>Uvjeti korištenja →</button></div>
    </div>
  </>;
}

export const PRICING_CSS = `
.prc{padding:14px 14px 40px}.wide .prc{padding-left:0;padding-right:0}.prc h1{font-size:var(--fs-xl);margin:4px 0 6px;letter-spacing:-.3px}.prc-l{color:var(--mut);margin:0 0 6px;font-size:var(--fs-md)}.prc h2{font-size:var(--fs-lg);margin:22px 0 10px}
.pcs{display:grid;gap:12px}.wide .pcs{grid-template-columns:repeat(3,1fr)}
.pc{position:relative;background:#fff;border-radius:18px;padding:18px 16px 16px;border:2px solid transparent;display:flex;flex-direction:column;box-shadow:0 2px 12px rgba(20,30,70,.06)}.pc.hot{border-color:var(--brand)}
.pc-hot{position:absolute;top:-11px;left:16px;background:var(--brand);color:#fff;font-size:var(--fs-xs);font-weight:800;border-radius:999px;padding:4px 10px}
.pc-n{font-size:var(--fs-md)}.pc-p{font-size:var(--fs-2xl);font-weight:800;letter-spacing:-.5px;margin:4px 0 10px}.pc-p small{font-size:var(--fs-sm);font-weight:600;color:var(--mut);letter-spacing:0}
.pc ul{list-style:none;padding:0;margin:0 0 14px;display:grid;gap:7px;flex:1}.pc li{display:flex;gap:8px;font-size:var(--fs-sm);line-height:1.35}.pc li svg{flex:none;color:#22a559;margin-top:2px}
.pc-b{display:block;text-align:center;border:0;border-radius:12px;background:#eef2ff;color:#2343c4;font:inherit;font-weight:800;font-size:var(--fs-md);padding:12px;text-decoration:none;cursor:pointer}.pc.hot .pc-b{background:var(--brand);color:#fff}
.prc-free{display:flex;gap:12px;align-items:flex-start;background:var(--ink);color:#fff;border-radius:16px;padding:14px 16px;margin-bottom:14px}.prc-free svg{color:var(--lime);flex:none;margin-top:2px}.prc-free b{display:block;font-size:var(--fs-md);margin-bottom:2px}.prc-free span{font-size:var(--fs-sm);line-height:1.45;opacity:.92}
.prc-n{margin-top:18px;font-size:var(--fs-sm);color:var(--mut);line-height:1.55}.prc-n p{margin:0 0 8px}.prc-n a{color:var(--brand);font-weight:700}.prc-n .lnk2{border:0;background:none;padding:0;font:inherit;font-weight:700}
html.dark .prc h1,html.dark .prc h2,html.dark .pc-n,html.dark .pc-p{color:#eef0f6}html.dark .pc{background:var(--dk-surface);box-shadow:none}html.dark .pc-b{background:#262c45;color:#a8b8ff}html.dark .pc.hot .pc-b{background:var(--brand);color:#fff}html.dark .prc-n a{color:var(--dk-accent)}
`;
