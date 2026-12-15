import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { canAutoReload, reloadOnceForNewVersion } from './lib/newVersion.js'

// Se publicó una versión nueva mientras la página estaba abierta: en páginas públicas se recarga sola
window.addEventListener('vite:preloadError', (event) => {
  if (canAutoReload() && reloadOnceForNewVersion()) event.preventDefault()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

