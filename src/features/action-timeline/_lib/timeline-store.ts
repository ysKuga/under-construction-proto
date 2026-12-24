import { createStore } from 'zustand/vanilla'

import { TimelineStore, TimelineStoreState } from '../types'

import { addIntent, advanceTimeline } from './timeline'

/**
 * タイムラインの store を生成する
 *
 * - store の更新は段階の開始・終了時と企図の追加時のみ
 *   - 段階の始まらず終わらない時刻へ進めても更新しない（毎フレームの再レンダリングを避ける）
 *   - そのため `timeline.now` は最後の更新の時刻に留まる
 */
export const createTimelineStore = (): TimelineStore =>
  createStore<TimelineStoreState>((set, get) => {
    /** 時刻 until まで進め、段階が始まった・終わった場合のみ更新する */
    const advance = (until: number) => {
      const { emitted, state } = advanceTimeline(get().timeline, until)

      if (emitted.length === 0) return

      set(({ log }) => ({ log: [...log, ...emitted], timeline: state }))
    }

    return {
      add: (intent, now) => {
        advance(now)
        set(({ timeline }) => ({
          timeline: addIntent({ ...timeline, now }, intent),
        }))
        // 足した企図が時刻 now から始まる場合、その開始を記録する
        advance(now)
      },
      advance,
      log: [],
      timeline: { active: [], now: 0, queued: [] },
    }
  })
