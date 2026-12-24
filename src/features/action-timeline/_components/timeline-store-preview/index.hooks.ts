import { useState } from 'react'
import { useStore } from 'zustand'

import { useEffectRunGameClock } from '../../_hooks/use-effect-run-game-clock'
import { useEffectRunTimeline } from '../../_hooks/use-effect-run-timeline'
import { createGameClockStore } from '../../_lib/game-clock'
import { createTimelineStore } from '../../_lib/timeline-store'

import { useAddIntent } from './_hooks/use-add-intent'
import { UseTimelineStorePreviewReturn } from './index.types'

/**
 * 時計とタイムラインの store を生成して動かし、表示・操作に使う値を返す
 */
export const useTimelineStorePreview = (): UseTimelineStorePreviewReturn => {
  /** 確認用の時計（mount の間は同じものを使う） */
  const [gameClockStore] = useState(createGameClockStore)
  /** 確認用のタイムライン（mount の間は同じものを使う） */
  const [timelineStore] = useState(createTimelineStore)
  /** 進行中の企図 */
  const active = useStore(timelineStore, (state) => state.timeline.active)
  /** 始めた・終えた段階の記録 */
  const log = useStore(timelineStore, (state) => state.log)
  const { addIntent } = useAddIntent(gameClockStore, timelineStore)

  useEffectRunGameClock(gameClockStore)
  useEffectRunTimeline(timelineStore, gameClockStore)

  return { active, addIntent, log }
}
