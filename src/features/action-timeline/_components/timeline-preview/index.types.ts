import { ChangeEventHandler } from 'react'

import { Intent, TimelineLogEntry } from '../../types'

export type TimelinePreviewProps = {
  /** 表示する企図（全て時刻 0 に追加する） */
  intents: Intent[]
}

export type UseTimelinePreviewReturn = {
  /** 表示中の時刻（`endTime` を上限とする） */
  currentTime: number
  /** 現在時刻の縦線の位置（棒の領域に対する %） */
  cursorPercent: number
  /** 表示中の時刻までに始めた・終えた段階の記録 */
  emitted: TimelineLogEntry[]
  /** 全ての企図が終わる時刻（スライダーの上限） */
  endTime: number
  /** 段階の横棒の幅（棒の領域に対する %） */
  getPhaseWidth: (duration: number) => string
  /** スライダーの変更で表示する時刻を設定する */
  handleTimeChange: ChangeEventHandler<HTMLInputElement>
}
