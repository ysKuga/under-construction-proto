import { useEffect } from 'react'

import { GameClockStore } from '../types'

/** 1 フレームで進める実時間の上限（ms）。タブの非表示からの復帰で時刻が飛ぶのを防ぐ */
const MAX_FRAME_DELTA_MS = 100

/**
 * 毎フレーム、前のフレームからの実時間で時計を進める
 *
 * @param gameClockStore 進める時計
 */
export const useEffectRunGameClock = (gameClockStore: GameClockStore) => {
  // requestAnimationFrame の間隔で時計を進め、unmount で止める
  useEffect(() => {
    /** 予約中のフレームの handle */
    let handle = 0
    /** 前のフレームの時刻（実時間の ms） */
    let last = performance.now()

    /** 経過した実時間で時計を進め、次のフレームを予約する */
    const tick = (time: number) => {
      gameClockStore
        .getState()
        .advance(Math.min(Math.max(time - last, 0), MAX_FRAME_DELTA_MS))
      last = time
      handle = requestAnimationFrame(tick)
    }

    handle = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(handle)
  }, [gameClockStore])
}
