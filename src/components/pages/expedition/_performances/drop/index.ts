import { useCallback } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { useActorsStoreApi } from '@/components/pages/expedition/_stores/actors'
import {
  ACTION_ARM_TOGGLE,
  type ArmToggleOverride,
} from '@/components/theater/figure/box-bot'
import { Actor } from '@/types/theater/actor'

import { usePlayPerformance } from '../_hooks/use-play-performance'

import { createDropPerformance } from './_lib/create-drop-performance'

/**
 * 落ちる間に腕を上げる角度（rad、下げ位置から）
 *
 * - 水平より 70 度上（真下から 160 度）まで上げる
 * - 下げ位置の腕は、真下から 0.5 rad 開いている（box-bot の肩の開きの既定値）
 */
const ARMS_UP_DELTA = (160 * Math.PI) / 180 - 0.5
/**
 * 落ちる間に腕を上げる速さ（`approach` の減衰係数）
 *
 * - 既定（9）より遅くし、落ちる時間に応じて上がっていくように見せる
 * - 登場時の落下（700ms）で、着地までに `ARMS_UP_DELTA` の約 97% まで上がる
 */
const ARMS_UP_APPROACH_RATE = 5
/** 着地で腕を下げる速さ（`approach` の減衰係数）。既定（9）の倍にし、着地の勢いで素早く下ろす */
const ARMS_DOWN_APPROACH_RATE = 18

/** 指定の高さから落とした回数 */
let dropCount = 0

/**
 * 指定の高さからの落下の識別子を作る
 *
 * - 毎回変え、何度でも行えるようにする。使用元が複数でも重ならないよう、ページ全体で数える
 */
const createDropId = (): string => {
  dropCount += 1

  return `drop-${dropCount}`
}

/** 落下の指定 */
type DropOptions = {
  /**
   * 落ち始める高さ（px、拡縮前、0 より大きい値）
   *
   * - 省略時は画面の上から落とす（登場時。ステージのリセットまで 1 回だけ）
   */
  height?: number
  /** 着地の弾みが収まった時の処理 */
  onEnd?: () => void
}

/** actor を落とす関数を返す */
export const usePlayDrop = () => {
  const actorsStoreApi = useActorsStoreApi()
  const hexStageHandleRef = useHexStageHandleRef()
  const playPerformance = usePlayPerformance()

  return useCallback(
    (actorId: Actor['id'], { height, onEnd }: DropOptions = {}) => {
      /** 演出の識別子 */
      const id = height === undefined ? 'drop' : createDropId()

      playPerformance(
        actorId,
        createDropPerformance({
          height,
          id,
          setArmsUp: (isUp) => {
            /** 腕の上げ下げの指定 */
            const detail: ArmToggleOverride = {
              approachRate: isUp
                ? ARMS_UP_APPROACH_RATE
                : ARMS_DOWN_APPROACH_RATE,
              isUp,
              upDelta: ARMS_UP_DELTA,
            }

            actorsStoreApi
              .getState()
              .actors[actorId]?.eventTarget.dispatchEvent(
                new CustomEvent(ACTION_ARM_TOGGLE, { detail }),
              )
          },
          setTopOpen: (isTopOpen) =>
            hexStageHandleRef.current?.setTopOpen(isTopOpen),
        }),
        onEnd,
      )
    },
    [actorsStoreApi, hexStageHandleRef, playPerformance],
  )
}
