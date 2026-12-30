import { StoreApi } from 'zustand/vanilla'

import { GAME_PHASES } from './constants'

/**
 * ゲームのフェーズ
 *
 * - 開始: `starting`、進行: `playing`、終了: `clearing`・`cleared`
 * - 各フェーズの意味・追加は `GAME_PHASES`（`constants.ts`）
 */
export type GamePhase = (typeof GAME_PHASES)[number]

/**
 * フェーズごとに許可する操作・演出
 *
 * - 各所はフェーズを直接見ず、ここの項目で可否を判定する
 */
export type PhasePermissions = {
  /** セルへの進入（進入ガード） */
  enterCell: boolean
  /** ステージの操作（`HexStage` の `interactive`） */
  operateStage: boolean
  /** EN 切れ演出（予防姿勢） */
  performEnergyOut: boolean
  /** bot 頭上・目標セル上の吹き出しの表示 */
  showBubbles: boolean
  /** 自動移動が EN 不足で止まった際の警告 */
  warnEnergyShortage: boolean
}

/** フェーズで可否を判定する操作・演出の名前 */
export type PhasePermission = keyof PhasePermissions

/**
 * ゲームのフェーズを保持する store
 *
 * - 遷移は `starting` → `playing` → `clearing` → `cleared` の一方向。戻すときはリセット（store の作り直し）
 */
export type GamePhaseState = {
  /**
   * 現在のフェーズで許可されているか
   *
   * @param permission 判定する操作・演出
   */
  allows: (permission: PhasePermission) => boolean
  /** bot がゴールセルの中心へ着いた。`clearing` のときのみ `cleared` へ進める */
  arriveAtGoal: () => void
  /** ゴールへ到達済みのフェーズ（`GOAL_REACHED_PHASES`）か */
  isGoalReached: () => boolean
  /** 現在のフェーズ */
  phase: GamePhase
  /** ゴールへ進入した。`playing` のときのみ `clearing` へ進める */
  reachGoal: () => void
  /** 開始時の演出を終えた。`starting` のときのみ `playing` へ進める */
  startPlaying: () => void
}

export type GamePhaseStore = StoreApi<GamePhaseState>
