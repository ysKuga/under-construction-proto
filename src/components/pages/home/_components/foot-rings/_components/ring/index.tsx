import { useRef } from 'react'
import type { Mesh } from 'three'

import { useSpread } from './_hooks/use-spread'

/** 輪の太さ（world） */
const RING_WIDTH = 0.08
/** 輪の円周の分割数 */
const RING_SEGMENTS = 96
/** 輪の色（bot の線と同じ） */
const RING_COLOR = '#191B21'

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
      <ringGeometry args={[radius - RING_WIDTH, radius, RING_SEGMENTS]} />
      <meshBasicMaterial color={RING_COLOR} />
    </mesh>
  )
}
