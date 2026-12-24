import { useCallback, useMemo, useState } from 'react'

import { addIntent, advanceTimeline } from '../../_lib/timeline'
import { Intent } from '../../types'

import { EMPTY_TIMELINE } from './index.constants'
import { TimelinePreviewProps, UseTimelinePreviewReturn } from './index.types'

/** 企図の全段階の所要時間の合計 */
const getTotalDuration = (intent: Intent) =>
  intent.phases.reduce((sum, { duration }) => sum + duration, 0)

/** 時刻の全体に対する割合（%）。全体が 0 なら 0 */
const toPercent = (value: number, total: number) =>
  total === 0 ? 0 : (value / total) * 100

/**
 * 時刻を指定してタイムラインを進めた結果を求める
 *
 * - 時刻を変えるたび、時刻 0 から計算し直す
 *
 * @param props コンポーネントの props
 */
export const useTimelinePreview = (
  props: TimelinePreviewProps,
): UseTimelinePreviewReturn => {
  const { intents } = props
  /** スライダーで指定した時刻 */
  const [time, setTime] = useState(0)
  /** 全ての企図が終わる時刻 */
  const endTime = useMemo(
    () => Math.max(0, ...intents.map(getTotalDuration)),
    [intents],
  )
  /** 表示中の時刻（企図の変更で `endTime` が縮んだ場合に備えて上限で抑える） */
  const currentTime = Math.min(time, endTime)
  /** 表示中の時刻までに始めた・終えた段階の記録 */
  const emitted = useMemo(
    () =>
      advanceTimeline(
        intents.reduce(
          (state, intent) => addIntent(state, intent),
          EMPTY_TIMELINE,
        ),
        currentTime,
      ).emitted,
    [currentTime, intents],
  )
  /** 段階の横棒の幅（棒の領域に対する %） */
  const getPhaseWidth = useCallback(
    (duration: number) => `${toPercent(duration, endTime)}%`,
    [endTime],
  )
  /** スライダーの変更で表示する時刻を設定する */
  const handleTimeChange = useCallback<
    UseTimelinePreviewReturn['handleTimeChange']
  >((event) => setTime(Number(event.target.value)), [])

  return {
    currentTime,
    cursorPercent: toPercent(currentTime, endTime),
    emitted,
    endTime,
    getPhaseWidth,
    handleTimeChange,
  }
}
