import { initPlasmicLoader } from '@plasmicapp/loader-react'
import { registerToorBeComponents } from './plasmic/register'

const projectId = import.meta.env.VITE_PLASMIC_PROJECT_ID
const token = import.meta.env.VITE_PLASMIC_TOKEN

export const PLASMIC = projectId && token
  ? initPlasmicLoader({
      projects: [{ id: projectId, token }],
      preview: import.meta.env.DEV,
    })
  : null

if (PLASMIC) {
  registerToorBeComponents(PLASMIC)
}
