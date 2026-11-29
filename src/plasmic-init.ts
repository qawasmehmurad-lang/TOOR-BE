import { initPlasmicLoader } from '@plasmicapp/loader-react'

const projectId = import.meta.env.VITE_PLASMIC_PROJECT_ID
const token = import.meta.env.VITE_PLASMIC_TOKEN

if (!projectId || !token) {
  throw new Error('Plasmic environment variables are missing')
}

export const PLASMIC = initPlasmicLoader({
  projects: [
    {
      id: projectId,
      token,
    },
  ],
  preview: import.meta.env.DEV,
})
