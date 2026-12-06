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
