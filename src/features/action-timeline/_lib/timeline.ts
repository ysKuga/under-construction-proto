import {
  ActiveIntent,
  AdvanceTimelineResult,
  Intent,
  IntentOutcome,
  OutcomeResolvers,
  StepTimelineResult,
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
 * actor が企図を進行中・順番待ちか
 *
 * @param state タイムラインの状態
 * @param actorId 対象の actor
 */
export const isActorBusy = (
  { active, queued }: TimelineState,
  actorId: Intent['actorId'],
): boolean =>
  [...active.map(({ intent }) => intent), ...queued].some(
    (intent) => intent.actorId === actorId,
  )

/**
 * 企図を現在時刻から始める
 *
 * - actor に進行中・順番待ちの企図があれば、順番待ちの末尾へ足す
 * - 開始の記録は `stepTimeline` が行う
 *
 * @param state タイムラインの状態
 * @param intent 追加する企図
 */
export const addIntent = (
  state: TimelineState,
  intent: Intent,
): TimelineState =>
  isActorBusy(state, intent.actorId)
    ? { ...state, queued: [...state.queued, intent] }
    : { ...state, active: [...state.active, startIntent(intent, state.now)] }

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
 * 結果を受けた actor の決断。順番待ちの企図のうち、続けるものを返す
 *
 * - 望まない結果なら、その actor の順番待ちを全て取り下げて止まる
 */
const decideQueued = (
  queued: Intent[],
  actorId: Intent['actorId'],
  outcome: IntentOutcome | undefined,
) =>
  outcome?.isSuccess === false
    ? queued.filter((intent) => intent.actorId !== actorId)
    : queued

/**
 * 時刻 until までの次の出来事（段階の開始・終了）を 1 つだけ進める
 *
 * - 実行の段階は、結果の処理の `getDelay` の時間で終え、その時点で結果を決める
 * - 結果が `endsIntent` なら、残りの段階を行わずに企図を終える
 * - 終えた企図は進行中から除き、同じ actor の順番待ちの先頭をその時刻から始める
 *
 * @param state タイムラインの状態
 * @param until 進める先の時刻
 * @param resolvers 結果の処理の一覧
 * @returns until までに出来事がなければ `undefined`
 */
export const stepTimeline = (
  state: TimelineState,
  until: number,
  resolvers: OutcomeResolvers = {},
): StepTimelineResult | undefined => {
  /** 次に出来事が起きる企図 */
  const current = findNext(state.active)

  // until までに出来事がない: 進めない
  if (!isDue(current, until)) return undefined

  const { intent } = current
  /** 出来事の時刻 */
  const at = getEventAt(current)
  /** 今の段階 */
  const { phase } = intent.phases[current.phaseIndex]
  /** 結果の処理（実行の段階のみ） */
  const resolver =
    phase === 'execution' && intent.action
      ? resolvers[intent.action.kind]
      : undefined

  // 段階の開始: 開始を記録し、実行なら結果の発生する時刻を段階の終わりにする
  if (!current.phaseStarted) {
    /** 開始を記録した企図 */
    const started: ActiveIntent = {
      ...current,
      phaseEndsAt: resolver?.getDelay
        ? at + resolver.getDelay(intent)
        : current.phaseEndsAt,
      phaseStarted: true,
    }

    return {
      entry: { at, edge: 'start', intentId: intent.id, phase },
      intent,
      state: {
        ...state,
        active: state.active.map((item) => (item === current ? started : item)),
        now: at,
      },
    }
  }

  /** 実行に対する結果 */
  const outcome = resolver?.resolve(intent)
  /** 続ける順番待ちの企図 */
  const queued = decideQueued(state.queued, intent.actorId, outcome)
  /** 段階の終了の記録 */
  const entry: TimelineLogEntry = {
    at,
    edge: 'end',
    intentId: intent.id,
    phase,
    ...(outcome && { outcome }),
  }
  /** 次の段階へ進めた企図。最後の段階を終えた・結果が企図を終える場合は `undefined` */
  const advanced = outcome?.endsIntent ? undefined : advancePhase(current)

  // 段階が残る: 進めた企図へ差し替える
  if (advanced) {
    return {
      entry,
      intent,
      state: {
        active: state.active.map((item) =>
          item === current ? advanced : item,
        ),
        now: at,
        queued,
      },
    }
  }

  // 企図を終えた（最後の段階の終了・結果の `endsIntent`）: 進行中から除き、同じ actor の順番待ちの先頭を終えた時刻から始める
  /** 同じ actor の順番待ちの先頭 */
  const following = queued.find(({ actorId }) => actorId === intent.actorId)
  /** 他の進行中の企図 */
  const others = state.active.filter((item) => item !== current)

  return {
    entry,
    intent,
    state: {
      active: following ? [...others, startIntent(following, at)] : others,
      now: at,
      queued: queued.filter((item) => item !== following),
    },
  }
}

/**
 * 時刻を進め、段階を始め・所要時間の経過した段階を順に終える
 *
 * - 始めた・終えた段階を時刻順に記録として返す
 * - 結果の処理は扱わない（store の `advance` が扱う）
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
  /** 進めた後の状態 */
  let current = state
  /** 次の出来事 */
  let step = stepTimeline(current, until)

  while (step) {
    emitted.push(step.entry)
    current = step.state
    step = stepTimeline(current, until)
  }

  return { emitted, state: { ...current, now: until } }
}
