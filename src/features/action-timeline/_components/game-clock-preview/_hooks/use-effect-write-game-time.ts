import { RefObject, useEffect } from 'react'

import { GameClockStore } from '../../../types'

/** ゲーム内の時刻（ms）を `分:秒.1/10 秒` の文字列にする */
const formatGameTime = (ms: number) => {
  /** 経過秒 */
  const seconds = ms / 1000

  return `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`
}

/**
 * 時計の時刻を要素へ直接書き込む
 *
 * - 毎フレーム変わるため、state を経由せず再レンダリングを避ける
 *
 * @param gameClockStore 表示する時計
 * @param timeRef 書き込む要素
 */
export const useEffectWriteGameTime = (
  gameClockStore: GameClockStore,
  timeRef: RefObject<HTMLOutputElement | null>,
) => {
  // 時刻の変化を購読し、要素の文字を書き換える
  useEffect(() => {
    /** 現在時刻を要素へ書き込む */
    const write = () => {
      if (!timeRef.current) return
      timeRef.current.textContent = formatGameTime(
        gameClockStore.getState().now,
      )
    }

    write()

    return gameClockStore.subscribe(write)
  }, [gameClockStore, timeRef])
}
