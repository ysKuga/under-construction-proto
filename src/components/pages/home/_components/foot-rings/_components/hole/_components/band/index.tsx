import { useRef } from 'react'
import { DoubleSide, type Group } from 'three'

import { INK_COLOR, RING_WIDTH } from '../../../../index.constants'

import { useCrumble } from './_hooks/use-crumble'

/** 帯を分ける破片の数 */
const PIECE_COUNT = 12
/** 破片 1 つの角度（rad） */
const PIECE_ANGLE = (2 * Math.PI) / PIECE_COUNT
/** 破片 1 つの円弧の分割数 */
const PIECE_SEGMENTS = 8
/** 破片の色（トップページの背景と同じ） */
const FLOOR_COLOR = '#ffffff'
/** 破片の面に対する輪の高さ（world）。面と重なってちらつくのを防ぐ */
const RING_Z = 0.004

type BandProps = {
  /** 外周に輪があるか */
  hasRing: boolean
  /** 内周の半径（world） */
  innerRadius: number
  /** 崩れる順（0 から。小さいほど先） */
  order: number
  /** 外周の半径（world） */
  outerRadius: number
}

/** 破片に分かれて落ちる、床の帯 */
export const Band = ({
  hasRing,
  innerRadius,
  order,
  outerRadius,
}: BandProps) => {
  /** 破片を並べる group */
  const groupRef = useRef<Group>(null)

  useCrumble(groupRef, order)

  /** 破片の中心の半径（world）。破片はここを軸に傾く */
  const centerRadius = (innerRadius + outerRadius) / 2

  return (
    <group ref={groupRef}>
      {Array.from({ length: PIECE_COUNT }, (_, index) => {
        /** 破片の始まりの角度（rad） */
        const startAngle = index * PIECE_ANGLE
        /** 破片の中心の角度（rad） */
        const centerAngle = startAngle + PIECE_ANGLE / 2
        /** 破片の中心の x（world） */
        const x = centerRadius * Math.cos(centerAngle)
        /** 破片の中心の y（床の面内、world） */
        const y = centerRadius * Math.sin(centerAngle)

        return (
          <group key={index} position={[x, y, 0]}>
            <mesh position={[-x, -y, 0]}>
              <ringGeometry
                args={[
                  innerRadius,
                  outerRadius,
                  PIECE_SEGMENTS,
                  1,
                  startAngle,
                  PIECE_ANGLE,
                ]}
              />
              {/* toneMapped: 背景の白とそろえるため、色の補正を外す */}
              <meshBasicMaterial
                color={FLOOR_COLOR}
                side={DoubleSide}
                toneMapped={false}
              />
            </mesh>
            {hasRing && (
              <mesh position={[-x, -y, RING_Z]}>
                <ringGeometry
                  args={[
                    outerRadius - RING_WIDTH,
                    outerRadius,
                    PIECE_SEGMENTS,
                    1,
                    startAngle,
                    PIECE_ANGLE,
                  ]}
                />
                <meshBasicMaterial color={INK_COLOR} side={DoubleSide} />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}
