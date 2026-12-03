import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import EmptyPlatform from './EmptyPlatform'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EmptyPlatform />
  </StrictMode>,
)
