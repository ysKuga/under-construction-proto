import {
  ActiveIntent,
  AdvanceTimelineResult,
  Intent,
  TimelineLogEntry,
  TimelineState,
} from '../types'

/**
 * 企図を現在時刻から始める
 *
 * @param state タイムラインの状態
 * @param intent 追加する企図
 */
export const addIntent = (
  state: TimelineState,
  intent: Intent,
): TimelineState => ({
  ...state,
  active: [
    ...state.active,
    {
      intent,
      phaseEndsAt: state.now + intent.phases[0].duration,
      phaseIndex: 0,
    },
  ],
})

/** 次に段階が終わる企図（同時刻は追加順で先のもの） */
const findNext = (active: ActiveIntent[]) =>
  active.reduce<ActiveIntent | undefined>(
    (min, item) => (!min || item.phaseEndsAt < min.phaseEndsAt ? item : min),
    undefined,
  )

/** 企図の今の段階が until までに終わるか */
const isDue = (
  item: ActiveIntent | undefined,
  until: number,
): item is ActiveIntent => item !== undefined && item.phaseEndsAt <= until

/**
 * 時刻を進め、所要時間の経過した段階を順に終える
 *
 * - 終えた段階を時刻順に記録として返す
 * - 最後の段階を終えた企図は進行中から除く
 *
 * @param state タイムラインの状態
 * @param until 進める先の時刻
 */
export const advanceTimeline = (
  state: TimelineState,
  until: number,
): AdvanceTimelineResult => {
  /** 終えた段階の記録 */
  const emitted: TimelineLogEntry[] = []
  /** 進行中の企図 */
  let active = state.active
  /** 次に段階が終わる企図 */
  let next = findNext(active)

  while (isDue(next, until)) {
    /** 段階を終える企図 */
    const current = next
    /** 次の段階の添字 */
    const phaseIndex = current.phaseIndex + 1
    /** 次の段階。最後の段階を終えた場合は `undefined` */
    const following = current.intent.phases[phaseIndex]

    emitted.push({
      at: current.phaseEndsAt,
      intentId: current.intent.id,
      phase: current.intent.phases[current.phaseIndex].phase,
    })
    active = following
      ? active.map((item) =>
          item === current
            ? {
                ...item,
                phaseEndsAt: item.phaseEndsAt + following.duration,
                phaseIndex,
              }
            : item,
        )
      : active.filter((item) => item !== current)
    next = findNext(active)
  }

  return { emitted, state: { active, now: until } }
}
