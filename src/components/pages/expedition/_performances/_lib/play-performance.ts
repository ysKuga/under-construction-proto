import { ActorElementsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements/types'
import {
  GameClockStore,
  Intent,
  TimelineStore,
} from '@/features/action-timeline/types'
import { Actor } from '@/types/theater/actor'

import { PERFORMANCE_KIND } from '../../_lib/is-performing'
import { ActorPerformance } from '../types'

/** 演出を進めるための store */
type PerformanceStores = {
  /** 動かす DOM を引く actor-elements store */
  actorElementsStore: ActorElementsStore
  /** ゲーム内の時計の store */
  clock: GameClockStore
  /** 演出の企図を足すタイムラインの store */
  timeline: TimelineStore
}

/**
 * actor の演出を行う
 *
 * - 演出をタイムラインの企図として足す。同じ actor の他の企図（移動・EN 切れ）とは順番に進む
 * - 最中はステージの操作を止める（`isPerforming`）
 * - 見た目はゲーム内の時計で進める（時間の速さ・停止に従い、描画が詰まっても途中が飛ばない）
 * - 同じ識別子の演出が既にあれば何もしない（StrictMode の effect の再実行で重ねないため）
 * - 終わると時計の購読を自ら止める
 *
 * @param stores 演出を進めるための store
 * @param actorId 演出する actor
 * @param performance 演出
 * @param onEnd 演出が終わった時の処理。DOM が無く見た目を描けなかった場合も呼ぶ
 */
export const playPerformance = (
  { actorElementsStore, clock, timeline }: PerformanceStores,
  actorId: Actor['id'],
  performance: ActorPerformance,
  onEnd?: () => void,
): void => {
  const { durationMs, finish, id, render } = performance
  /** 演出の企図 */
  const intent: Intent = {
    action: { kind: PERFORMANCE_KIND },
    actorId,
    id: `${PERFORMANCE_KIND}-${actorId}-${id}`,
    phases: [{ duration: durationMs, phase: 'execution' }],
  }
  const { log, timeline: current } = timeline.getState()
  /** 同じ演出を既に足したか */
  const isAdded =
    log.some(({ intentId }) => intentId === intent.id) ||
    current.queued.some((queued) => queued.id === intent.id)

  // 既に足した: 重ねない
  if (isAdded) return

  timeline.getState().add(intent, clock.getState().now)

  /** 今の時刻の見た目にする。演出が終わっていれば `true` を返す */
  const update = (): boolean => {
    const { active, queued } = timeline.getState().timeline
    /** 進行中の演出の企図 */
    const item = active.find((activeItem) => activeItem.intent === intent)
    /** 位置を測る要素・動かす要素・影 */
    const { anchor, body, shadow } =
      actorElementsStore.getState().elements[actorId] ?? {}

    /** 順番待ちか */
    const isQueued = queued.includes(intent)

    // 順番待ち: 始まるまで待つ
    if (isQueued) return false

    // 演出が終わった: 見た目を戻し、終わりを伝える
    if (!item) {
      if (anchor && body && shadow) finish({ anchor, body, shadow })
      onEnd?.()

      return true
    }

    /** 演出の開始からの経過時間 */
    const elapsedMs = clock.getState().now - (item.phaseEndsAt - durationMs)

    if (anchor && body && shadow) {
      render(Math.min(elapsedMs, durationMs), { anchor, body, shadow })
    }

    return false
  }

  /** 時計の購読を止める関数 */
  const unsubscribe = clock.subscribe(() => {
    if (update()) unsubscribe()
  })

  update()
}
