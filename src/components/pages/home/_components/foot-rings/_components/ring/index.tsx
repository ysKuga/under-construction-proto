import { useRef } from 'react'
import type { Mesh } from 'three'

import { CIRCLE_SEGMENTS, INK_COLOR, RING_WIDTH } from '../../index.constants'

import { useSpread } from './_hooks/use-spread'

type RingProps = {
  /** 外周の半径（world） */
  radius: number
}

/** 足元から波紋のように広がり、指定の大きさで止まる輪 */
export const Ring = ({ radius }: RingProps) => {
  /** 広げる対象の mesh */
  const meshRef = useRef<Mesh>(null)

  useSpread(meshRef)

  return (
    <mesh ref={meshRef}>
      <ringGeometry args={[radius - RING_WIDTH, radius, CIRCLE_SEGMENTS]} />
      <meshBasicMaterial color={INK_COLOR} />
    </mesh>
  )
}
