import {
  CIRCLE_SEGMENTS,
  INK_COLOR,
  RING_RADII,
  RING_WIDTH,
} from '../../index.constants'

import { Band } from './_components/band'

/** 穴の半径（world）。隙間が見えないよう、縁として残る一番外の輪の下へ太さの半分だけ重ねる */
const HOLE_RADIUS = RING_RADII[0] - RING_WIDTH / 2
/** 床の下を隠す面の外周の半径（world）。穴の外から床の下が見えない広さ */
const FLOOR_RADIUS = 20
/** 床の下を隠す面の高さ（床からの差、world）。輪を隠さないよう床より下げる */
const FLOOR_Z = -0.01

/** 崩す床の帯。内側から順に崩す。外周に輪があるのは内側の 2 つのみ */
const BANDS = [
  { hasRing: true, innerRadius: 0, outerRadius: RING_RADII[2] },
  { hasRing: true, innerRadius: RING_RADII[2], outerRadius: RING_RADII[1] },
  {
    hasRing: false,
    innerRadius: RING_RADII[1],
    outerRadius: RING_RADII[0] - RING_WIDTH,
  },
]

/**
 * 床が内側から崩れて開く穴
 *
 * - 床の下を隠す面 → 穴の底 → 破片・bot の順に描き、落ちる物を穴の中にだけ見せる
 */
export const Hole = () => {
  return (
    <>
      {/* 床の下を隠す面: 色は描かず奥行きのみ書き、穴の外から床の下の物が見えないようにする */}
      <mesh position={[0, 0, FLOOR_Z]} renderOrder={-2}>
        <ringGeometry args={[HOLE_RADIUS, FLOOR_RADIUS, CIRCLE_SEGMENTS]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>
      {/* 穴の底: 奥行きを書かず、床の下へ落ちる物を隠さない */}
      <mesh position={[0, 0, FLOOR_Z]} renderOrder={-1}>
        <circleGeometry args={[HOLE_RADIUS, CIRCLE_SEGMENTS]} />
        <meshBasicMaterial color={INK_COLOR} depthWrite={false} />
      </mesh>
      {BANDS.map((band, order) => (
        <Band key={band.outerRadius} order={order} {...band} />
      ))}
    </>
  )
}
