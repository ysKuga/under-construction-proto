import { useFrame } from '@react-three/fiber'
import { type RefObject, useRef } from 'react'
import { MathUtils, type Object3D } from 'three'

/** 広がる速さ（減衰係数。大きいほど速い） */
const SPREAD_RATE = 6

/**
 * 表示した時に、中心から元の大きさまで広げる
 *
 * @param objectRef 広げる対象
 */
export const useSpread = (objectRef: RefObject<null | Object3D>): void => {
  /** 元の大きさに対する、今の大きさの割合（0〜1） */
  const scaleRef = useRef(0)

  useFrame((_, dt) => {
    scaleRef.current = MathUtils.damp(scaleRef.current, 1, SPREAD_RATE, dt)
    objectRef.current?.scale.setScalar(scaleRef.current)
  })
}
