import {
  PlasmicRootProvider,
  PlasmicComponent,
} from '@plasmicapp/loader-react'

import { PLASMIC } from './plasmic-init'

export default function PlasmicPreview() {
  return (
    <PlasmicRootProvider loader={PLASMIC}>
      <PlasmicComponent component="Homepage" />
    </PlasmicRootProvider>
  )
}
