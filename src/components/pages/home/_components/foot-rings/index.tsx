'use client'

import { Hole } from './_components/hole'
import { Ring } from './_components/ring'
import { RING_RADII } from './index.constants'

/** 足元の床の位置（world）。接地影に写らないよう、影の面（y = -1.42）よりわずかに下げる */
const FLOOR_POSITION: [number, number, number] = [0, -1.43, 0]

/** 面を上へ向け、床と水平にする回転（rad） */
const FLOOR_ROTATION: [number, number, number] = [-Math.PI / 2, 0, 0]

type FootRingsProps = {
  /** 表示する輪の数。外側から数える */
  count: number
  /** 床を崩して穴を開けるか。一番外の輪は穴の縁として残る */
  isOpen?: boolean
}

/**
 * FootRings — bot の足元へ、外周から内側へ重ねる同心円の輪と、落ちる穴
 *
 * - `BoxBot`（3D）の children として渡す。bot と同じ 3D 空間に置き、回転・拡大でずれないようにする
 */
export const FootRings = ({ count, isOpen = false }: FootRingsProps) => {
  return (
    <group position={FLOOR_POSITION} rotation={FLOOR_ROTATION}>
      {/* 穴が開いた後の内側の輪は、Hole が床の破片と一緒に落とす */}
      {RING_RADII.slice(0, isOpen ? 1 : count).map((radius) => (
        <Ring key={radius} radius={radius} />
      ))}
      {isOpen && <Hole />}
    </group>
  )
}
