import { MainSequenceStar } from './MainSequenceStar'
import { ProtoStar } from './ProtoStar'
import { RedGiant } from './RedGiant'
import { StellarCollapse } from './StellarCollapse'
import { StellarNursery } from './StellarNursery'

/**
 * The five stages are placed along the camera's corridor, so scroll alone walks
 * the star through its life. All five share the single scene and renderer.
 */
export function StellarEvolution() {
  return (
    <group>
      <StellarNursery />
      <ProtoStar />
      <MainSequenceStar />
      <RedGiant />
      <StellarCollapse />
    </group>
  )
}