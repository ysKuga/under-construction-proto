import { createStore } from 'zustand/vanilla'

import { TimelineStore, TimelineStoreState } from '../types'

import { addIntent, advanceTimeline } from './timeline'

/**
 * タイムラインの store を生成する
 *
 * - store の更新は段階の終了時と企図の追加時のみ
 *   - 段階の終わらない時刻へ進めても更新しない（毎フレームの再レンダリングを避ける）
 *   - そのため `timeline.now` は最後の更新の時刻に留まる
 */
export const createTimelineStore = (): TimelineStore =>
  createStore<TimelineStoreState>((set, get) => {
    /** 時刻 until まで進め、段階が終わった場合のみ更新する */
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
      },
      advance,
      log: [],
      timeline: { active: [], now: 0 },
    }
  })
