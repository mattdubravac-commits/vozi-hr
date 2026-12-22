import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// Engleska verzija je uklonjena: očisti spremljeni izbor jezika
try { localStorage.removeItem('vozi_lang') } catch { /* bez spremanja */ }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
