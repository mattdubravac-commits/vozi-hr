import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import './index.css'
import App from './App.jsx'
// Engleska verzija je uklonjena: očisti spremljeni izbor jezika
try { localStorage.removeItem('vozi_lang') } catch { /* bez spremanja */ }
// Nakon nove verzije stara stranica može tražiti datoteku koje više nema: tada se jednom osvježi
window.addEventListener('vite:preloadError', e => { if (!sessionStorage.getItem('vozi_reload')) { sessionStorage.setItem('vozi_reload', '1'); e.preventDefault(); location.reload() } })
setTimeout(() => { try { sessionStorage.removeItem('vozi_reload') } catch { /* */ } }, 10000)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
