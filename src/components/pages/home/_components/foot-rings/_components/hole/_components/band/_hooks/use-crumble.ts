import { useFrame } from '@react-three/fiber'
import { type RefObject, useRef } from 'react'
import type { Group } from 'three'

/** 帯 1 つごとの、崩れ始めの遅れ（秒） */
const BAND_DELAY = 0.1
/** 同じ帯の中での、崩れ始めのばらつきの最大（秒） */
const PIECE_DELAY = 0.08
/** 破片 1 つの落ち始めてから消えるまで（秒）。bot の落下とそろえる */
const FALL_DUR = 0.7
/** 破片が消えるまでに落ちる深さ（world）。bot の落下とそろえる */
const FALL_DEPTH = 5
/** 傾く速さの最大（rad/秒） */
const TILT_SPEED = 4

/** 破片ごとに散らばった値（0〜1）を返す。毎回同じ崩れ方にする */
const getScatter = (index: number): number => (index * 0.618) % 1

/**
 * 子（破片）を、少しずつずらして傾けながら落とす
 *
 * @param groupRef 破片を並べる group
 * @param order 帯の崩れる順（0 から。小さいほど先）
 */
export const useCrumble = (
  groupRef: RefObject<Group | null>,
  order: number,
): void => {
  /** 崩れ始めてからの経過秒数 */
  const elapsedRef = useRef(0)

  useFrame((_, dt) => {
    elapsedRef.current += dt

    groupRef.current?.children.forEach((piece, index) => {
      /** 破片ごとに散らばった値（0〜1） */
      const scatter = getScatter(index)
      /** この破片が落ち始めてからの秒数（落ち始める前は 0） */
      const fallSec = Math.max(
        0,
        elapsedRef.current - order * BAND_DELAY - scatter * PIECE_DELAY,
      )

      piece.position.z = -FALL_DEPTH * (fallSec / FALL_DUR) ** 2
      piece.rotation.x = (scatter * 2 - 1) * TILT_SPEED * fallSec
      piece.rotation.y = (0.5 - scatter) * TILT_SPEED * fallSec
      // 落ち切った破片を隠す（見下ろすと、穴の奥に残って見えるため）
      piece.visible = fallSec < FALL_DUR
    })
  })
}
