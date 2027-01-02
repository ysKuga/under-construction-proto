import { createStore } from 'zustand/vanilla'

import {
  Intent,
  OutcomeResolvers,
  TimelineStore,
  TimelineStoreState,
} from '../types'

import { addIntent, stepTimeline } from './timeline'

/**
 * タイムラインの store を生成する
 *
 * - ゲームマスター（GM）の役を持つ。時刻順に進め、登録された結果の処理で実行に対する結果を確定させる
 * - 出来事 1 つごとに store を更新し、結果を反映してから次へ進む
 * - store の更新は段階の開始・終了時と企図の追加時のみ
 *   - 段階の始まらず終わらない時刻へ進めても更新しない（毎フレームの再レンダリングを避ける）
 *   - そのため `timeline.now` は最後の更新の時刻に留まる
 */
export const createTimelineStore = (): TimelineStore =>
  createStore<TimelineStoreState>((set, get) => {
    /** 登録された結果の処理 */
    const resolvers: OutcomeResolvers = {}

    /** 企図に出た結果を記録から探す */
    const findOutcome = (intentId: Intent['id']) =>
      get().log.findLast(
        (entry) => entry.intentId === intentId && entry.outcome,
      )?.outcome

    /** 時刻 until まで、出来事を 1 つずつ進める */
    const advance = (until: number) => {
      /** 次の出来事 */
      let step = stepTimeline(get().timeline, until, resolvers)

      while (step) {
        const { entry, intent, state } = step
        const { outcome } = entry
        const { action } = intent
        /** 実行に対する結果が出たか */
        const hasOutcome = outcome !== undefined && action !== undefined
        /** アクションを持つ企図を終えたか（最後の段階の終了・結果の `endsIntent`） */
        const isCompleted =
          action !== undefined &&
          !state.active.some((item) => item.intent === intent)

        set(({ log }) => ({ log: [...log, entry], timeline: state }))

        // 結果が出た: 次の出来事が反映後の状況で決まるよう、先に反映する
        if (hasOutcome) {
          resolvers[action.kind]?.apply?.(intent, outcome)
        }

        // 企図を終えた: 完了時の処理を呼ぶ
        if (isCompleted) {
          resolvers[action.kind]?.complete?.(intent, findOutcome(intent.id))
        }

        // 反映で企図が足される場合があるため、最新の状態から進める
        step = stepTimeline(get().timeline, until, resolvers)
      }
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
      registerResolver: (kind, resolver) => {
        resolvers[kind] = resolver

        return () => {
          // 登録が差し替わっていない: 外す（差し替え後の古い解除では、新しい登録を消さない）
          if (resolvers[kind] === resolver) delete resolvers[kind]
        }
      },
      timeline: { active: [], now: 0, queued: [] },
    }
  })
