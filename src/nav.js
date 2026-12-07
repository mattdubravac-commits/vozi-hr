// Povijest preglednika: tipka "natrag" (Android, preglednik, miš) vraća korak nazad.
// "Slojevi" su privremena stanja unutar ekrana (korak obrasca, otvoreni popis)
// koja se zatvaraju tipkom natrag prije nego se promijeni ekran.
const layers = [];
let skip = 0, pending = null, onView = () => { };

export const setViewHandler = f => { onView = f; };

export const openLayer = close => {
  layers.push(close);
  history.pushState({ ...history.state, layer: layers.length }, "");
};

// Zatvaranje iz sučelja (gumb X, "Natrag" u obrascu): makni k unosa iz povijesti
export const closeLayer = (k = 1) => {
  k = Math.min(k, layers.length); if (!k) return;
  layers.splice(-k); skip++; history.go(-k);
};

// Prije promjene ekrana očisti sve otvorene slojeve, pa tek onda nastavi
export const unwind = cb => {
  const n = layers.length;
  if (!n) return cb();
  layers.length = 0; skip++; pending = cb; history.go(-n);
};

window.addEventListener("popstate", e => {
  if (skip) { if (--skip) return; const p = pending; pending = null; p?.(); return; }
  if (layers.length) return layers.pop()();
  onView(e.state);
});
