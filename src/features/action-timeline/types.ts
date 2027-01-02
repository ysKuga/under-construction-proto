import { StoreApi } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

/** 行動の段階（docs/concept/ideas/action-phase.md の 5 段階） */
export type ActionPhase =
  /** 実行 */
  | 'execution'
  /** 企図 */
  | 'intent'
  /** 成否結果 */
  | 'outcome'
  /** 予備動作 */
  | 'pre-action'
  /** 事後処理 */
  | 'resolution'

/** 進行中の企図 */
export type ActiveIntent = {
  /** 企図の定義 */
  intent: Intent
  /** 今の段階が終わる時刻 */
  phaseEndsAt: number
  /** 今の段階（`intent.phases` の添字） */
  phaseIndex: number
  /** 今の段階の開始を記録したか */
  phaseStarted: boolean
}

/** `advanceTimeline` の戻り値 */
export type AdvanceTimelineResult = {
  /** この呼出で始めた・終えた段階の記録（時刻順） */
  emitted: TimelineLogEntry[]
  /** 進めた後の状態 */
  state: TimelineState
}

/** ゲーム内の時計の状態 */
export type GameClockState = {
  /**
   * 実時間の経過分だけ時刻を進める
   *
   * @param realDeltaMs 経過した実時間（ms）
   */
  advance: (realDeltaMs: number) => void
  /** 現在時刻（ゲーム内の ms） */
  now: number
  /** 時刻を 0 へ戻す */
  reset: () => void
  /**
   * 進行速度を設定する
   *
   * @param timeScale 進行速度
   */
  setTimeScale: (timeScale: number) => void
  /** 実時間に対する進行速度。1 が等倍、0 は停止 */
  timeScale: number
}

/** ゲーム内の時計の store */
export type GameClockStore = StoreApi<GameClockState>

/** 企図 1 件の定義 */
export type Intent = {
  /**
   * アクションの中身（省略可）
   *
   * - `kind` で種類を表す。中身は種類ごとに決め、結果の処理（`OutcomeResolver`）が `kind` で見分けて読む
   */
  action?: IntentAction
  /** 企図する actor */
  actorId: Actor['id']
  /** 企図の識別子 */
  id: string
  /** 段階と所要時間（進む順） */
  phases: {
    /** 所要時間 */
    duration: number
    /** 段階 */
    phase: ActionPhase
  }[]
}

/** 企図のアクションの中身 */
export type IntentAction = {
  /** 種類の中身 */
  [key: string]: unknown
  /** 種類（`move` 等） */
  kind: string
}

/**
 * 企図の実行に対する結果
 *
 * - 進入の拒否・衝突等も、企図を拒まずに結果で表す
 */
export type IntentOutcome = {
  /** 結果の中身 */
  [key: string]: unknown
  /** 残りの段階を行わず、結果の発生と同時に企図を終えるか（省略時は終えない） */
  endsIntent?: boolean
  /** actor の望んだ結果か */
  isSuccess: boolean
  /** 種類（`entered`・`blocked` 等） */
  kind: string
}

/** 企図の実行に対する結果の処理（アクションの種類ごとに登録する） */
export type OutcomeResolver = {
  /**
   * 結果を store（actor の位置等）へ反映する（省略可）
   *
   * - 結果の記録の直後、次の出来事へ進む前に呼ぶ
   *
   * @param intent 結果の出た企図
   * @param outcome 結果
   */
  apply?: (intent: Intent, outcome: IntentOutcome) => void
  /**
   * 企図を終えた時（最後の段階の終了・結果の `endsIntent`）の処理（省略可）
   *
   * - 終了を記録した後、次の出来事へ進む前に呼ぶ
   * - 望まない結果の企図でも呼ぶ。取り下げられた順番待ちの企図では呼ばない
   *
   * @param intent 終えた企図
   * @param outcome 結果。結果の出ない企図なら `undefined`
   */
  complete?: (intent: Intent, outcome: IntentOutcome | undefined) => void
  /**
   * 実行の開始から結果が発生するまでの時間を返す（省略可）
   *
   * - 実行の開始時に呼ぶ。壁に接していれば短く、離れていれば接触までの時間になる
   * - 省略時は企図の実行の段階の所要時間
   *
   * @param intent 実行を始める企図
   */
  getDelay?: (intent: Intent) => number
  /**
   * 結果を決める
   *
   * - 結果の発生する時点で呼ぶ。実行中に変わった状況も反映される
   *
   * @param intent 実行した企図
   */
  resolve: (intent: Intent) => IntentOutcome
}

/** 結果の処理の一覧（キーはアクションの種類） */
export type OutcomeResolvers = Partial<Record<string, OutcomeResolver>>

/** `stepTimeline` の戻り値 */
export type StepTimelineResult = {
  /** 始めた・終えた段階の記録 */
  entry: TimelineLogEntry
  /** 出来事の起きた企図 */
  intent: Intent
  /** 進めた後の状態 */
  state: TimelineState
}

/**
 * 段階の開始・終了の記録 1 件
 *
 * - 最初の段階の開始は企図の開始、最後の段階の終了か、結果が `endsIntent` の記録は企図の完了を表す
 */
export type TimelineLogEntry = {
  /** 時刻 */
  at: number
  /** 開始か終了か */
  edge: 'end' | 'start'
  /** 企図の識別子 */
  intentId: Intent['id']
  /** 実行に対する結果（結果の処理がある企図の、実行の段階の終了のみ） */
  outcome?: IntentOutcome
  /** 段階 */
  phase: ActionPhase
}

/** タイムラインの状態 */
export type TimelineState = {
  /** 進行中の企図（追加順）。1 actor につき 1 件 */
  active: ActiveIntent[]
  /** 現在時刻 */
  now: number
  /**
   * 順番待ちの企図（追加順）
   *
   * - actor の進行中の企図が終わった時刻に、その actor の先頭が始まる
   */
  queued: Intent[]
}

/** タイムラインの store */
export type TimelineStore = StoreApi<TimelineStoreState>

/** タイムラインの store の状態 */
export type TimelineStoreState = {
  /**
   * 企図を時刻 now から始める
   *
   * - 時刻 now までに終わる段階を終えてから足す
   * - actor に進行中・順番待ちの企図があれば、順番待ちへ足す（`addIntent`）
   *
   * @param intent 追加する企図
   * @param now 現在時刻
   */
  add: (intent: Intent, now: number) => void
  /**
   * 時刻 until まで進め、段階を始め・所要時間の経過した段階を終える
   *
   * - 段階が始まらず終わらなければ store を更新しない
   *
   * @param until 進める先の時刻
   */
  advance: (until: number) => void
  /** 始めた・終えた段階の記録（時刻順、追記のみ） */
  log: TimelineLogEntry[]
  /**
   * アクションの種類に対する結果の処理を登録する
   *
   * - 同じ種類へ登録すると差し替わる
   *
   * @param kind アクションの種類
   * @param resolver 結果の処理
   * @returns 登録を外す関数
   */
  registerResolver: (
    kind: IntentAction['kind'],
    resolver: OutcomeResolver,
  ) => () => void
  /** タイムライン */
  timeline: TimelineState
}
