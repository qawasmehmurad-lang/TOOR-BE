import { PlasmicRootProvider, PlasmicComponent } from '@plasmicapp/loader-react'
import { PLASMIC } from './plasmic-init'

export default function PlasmicPreview() {
  if (!PLASMIC) {
    return <main style={{ padding: 24, fontFamily: 'Arial, sans-serif' }}>أضف VITE_PLASMIC_PROJECT_ID و VITE_PLASMIC_TOKEN إلى متغيرات البيئة لتفعيل معاينة Plasmic.</main>
  }

  return (
    <PlasmicRootProvider loader={PLASMIC}>
      <PlasmicComponent component="Homepage" />
    </PlasmicRootProvider>
  )
}
