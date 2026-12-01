import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource-variable/geist'
import brandIcon from './assets/download.jpg'
import './index.css'
import App from './App.jsx'

const favicon = document.querySelector('link[rel="icon"]')
if (favicon) {
  favicon.href = brandIcon
  favicon.type = 'image/jpeg'
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
