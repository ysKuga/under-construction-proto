'use client'

import { Ring } from './_components/ring'

/** 輪の外周の半径（world）。外側から順に重ねる */
const RING_RADII = [2.4, 1.8, 1.2]

/** 足元の床の位置（world）。接地影に写らないよう、影の面（y = -1.42）よりわずかに下げる */
const FLOOR_POSITION: [number, number, number] = [0, -1.43, 0]

/** 面を上へ向け、床と水平にする回転（rad） */
const FLOOR_ROTATION: [number, number, number] = [-Math.PI / 2, 0, 0]

type FootRingsProps = {
  /** 表示する輪の数。外側から数える */
  count: number
}

/**
 * FootRings — bot の足元へ、外周から内側へ重ねる同心円の輪
 *
 * - `BoxBot`（3D）の children として渡す。bot と同じ 3D 空間に置き、回転・拡大でずれないようにする
 */
export const FootRings = ({ count }: FootRingsProps) => {
  return (
    <group position={FLOOR_POSITION} rotation={FLOOR_ROTATION}>
      {RING_RADII.slice(0, count).map((radius) => (
        <Ring key={radius} radius={radius} />
      ))}
    </group>
  )
}
