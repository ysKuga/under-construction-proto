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
   * - `kind` で種類を表す。中身は種類ごとに決め、規則が `kind` で見分けて読む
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
 * 段階の開始・終了の記録 1 件
 *
 * - 最初の段階の開始は企図の開始、最後の段階の終了は企図の完了を表す
 */
export type TimelineLogEntry = {
  /** 時刻 */
  at: number
  /** 開始か終了か */
  edge: 'end' | 'start'
  /** 企図の識別子 */
  intentId: Intent['id']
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
  /** タイムライン */
  timeline: TimelineState
}
