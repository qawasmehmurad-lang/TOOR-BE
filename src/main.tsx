import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import PlasmicPreview from './PlasmicPreview'
import PlasmicHost from './PlasmicHost'

const path = window.location.pathname

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {path === '/plasmic-host' ? (
      <PlasmicHost />
    ) : path === '/plasmic-preview' ? (
      <PlasmicPreview />
    ) : (
      <App />
    )}
  </StrictMode>,
)
