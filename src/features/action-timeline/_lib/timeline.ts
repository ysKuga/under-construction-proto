import {
  ActiveIntent,
  AdvanceTimelineResult,
  Intent,
  TimelineLogEntry,
  TimelineState,
} from '../types'

/** 企図を時刻 at から始めた進行中の企図（開始は未記録） */
const startIntent = (intent: Intent, at: number): ActiveIntent => ({
  intent,
  phaseEndsAt: at + intent.phases[0].duration,
  phaseIndex: 0,
  phaseStarted: false,
})

/**
 * 企図を現在時刻から始める
 *
 * - actor に進行中・順番待ちの企図があれば、順番待ちの末尾へ足す
 * - 開始の記録は `advanceTimeline` が行う
 *
 * @param state タイムラインの状態
 * @param intent 追加する企図
 */
export const addIntent = (
  state: TimelineState,
  intent: Intent,
): TimelineState => {
  /** actor が他の企図を進行中・順番待ちか */
  const isActorBusy = [
    ...state.active.map((item) => item.intent),
    ...state.queued,
  ].some(({ actorId }) => actorId === intent.actorId)

  return isActorBusy
    ? { ...state, queued: [...state.queued, intent] }
    : { ...state, active: [...state.active, startIntent(intent, state.now)] }
}

/** 企図の次の出来事（今の段階の開始の記録、または終了）の時刻 */
const getEventAt = (item: ActiveIntent) =>
  item.phaseStarted
    ? item.phaseEndsAt
    : item.phaseEndsAt - item.intent.phases[item.phaseIndex].duration

/** 次に出来事が起きる企図（同時刻は追加順で先のもの） */
const findNext = (active: ActiveIntent[]) =>
  active.reduce<ActiveIntent | undefined>(
    (min, item) => (!min || getEventAt(item) < getEventAt(min) ? item : min),
    undefined,
  )

/** 企図の次の出来事が until までに起きるか */
const isDue = (
  item: ActiveIntent | undefined,
  until: number,
): item is ActiveIntent => item !== undefined && getEventAt(item) <= until

/** 今の段階を終え、次の段階へ進めた企図。最後の段階なら `undefined` */
const advancePhase = (item: ActiveIntent): ActiveIntent | undefined => {
  /** 次の段階の添字 */
  const phaseIndex = item.phaseIndex + 1
  /** 次の段階 */
  const following = item.intent.phases[phaseIndex]

  return (
    following && {
      ...item,
      phaseEndsAt: item.phaseEndsAt + following.duration,
      phaseIndex,
      phaseStarted: false,
    }
  )
}

/**
 * 時刻を進め、段階を始め・所要時間の経過した段階を順に終える
 *
 * - 始めた・終えた段階を時刻順に記録として返す
 * - 最後の段階を終えた企図は進行中から除き、同じ actor の順番待ちの先頭をその時刻から始める
 *
 * @param state タイムラインの状態
 * @param until 進める先の時刻
 */
export const advanceTimeline = (
  state: TimelineState,
  until: number,
): AdvanceTimelineResult => {
  /** 始めた・終えた段階の記録 */
  const emitted: TimelineLogEntry[] = []
  /** 進行中の企図 */
  let active = state.active
  /** 順番待ちの企図 */
  let queued = state.queued
  /** 次に出来事が起きる企図 */
  let next = findNext(active)

  while (isDue(next, until)) {
    /** 出来事が起きる企図 */
    const current = next
    /** 今の段階 */
    const { phase } = current.intent.phases[current.phaseIndex]

    emitted.push({
      at: getEventAt(current),
      edge: current.phaseStarted ? 'end' : 'start',
      intentId: current.intent.id,
      phase,
    })

    /** 出来事の後の企図。最後の段階を終えた場合は `undefined` */
    const updated = current.phaseStarted
      ? advancePhase(current)
      : { ...current, phaseStarted: true }

    // 段階が残る: 進めた企図へ差し替える
    if (updated) {
      active = active.map((item) => (item === current ? updated : item))
      next = findNext(active)

      continue
    }

    // 最後の段階を終えた: 進行中から除き、同じ actor の順番待ちの先頭を終えた時刻から始める
    /** 同じ actor の順番待ちの先頭 */
    const following = queued.find(
      ({ actorId }) => actorId === current.intent.actorId,
    )

    active = active.filter((item) => item !== current)

    if (following) {
      queued = queued.filter((intent) => intent !== following)
      active = [...active, startIntent(following, current.phaseEndsAt)]
    }

    next = findNext(active)
  }

  return { emitted, state: { active, now: until, queued } }
}
