import { RefObject } from 'react'

import { GameClockState } from '../../types'

export type UseGameClockPreviewReturn = {
  /** 時刻を 0 へ戻す */
  reset: GameClockState['reset']
  /** 進行速度を設定する */
  setTimeScale: GameClockState['setTimeScale']
  /** 時刻の表示先（毎フレーム直接書き換える） */
  timeRef: RefObject<HTMLOutputElement | null>
  /** 現在の進行速度 */
  timeScale: number
}
