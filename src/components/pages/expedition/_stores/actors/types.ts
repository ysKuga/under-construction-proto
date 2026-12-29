import { StoreApi } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'

/**
 * actor が今行っているアクションの種類
 *
 * - `energy-out`: EN 切れの予防姿勢。EN が戻って復帰するまで続く
 * - `move`: セル間の移動。経路に沿った移動では、途中のマスでも途切れない
 */
export type ActorActionKind = 'energy-out' | 'move'

/** actor 1 体の情報 */
export type ActorInfo = {
  /** 現在セル */
  cell: HexCell
  /**
   * 今のアクション。何もしていなければ `undefined`
   *
   * - actor の行動を決める側が書き、描画の側は読むのみ
   */
  currentAction?: ActorActionKind
  /**
   * bot と共有する EventTarget
   *
   * - actor の配置（初期配置・`spawnActor`）で生成する
   * - `Actor` が bot の action の購読先にし、呼び出し元は同じ actorId で引いて\
   *   action（腕上げ等）を dispatch する
   */
  eventTarget: EventTarget
  /**
   * 直近の移動種別
   *
   * - `Actor` が位置の transition の有無を切り替えるのに使う。未設定は `move` 扱い
   */
  moveKind?: ActorMoveKind
}

/**
 * actor の直近の移動種別
 *
 * - `move`: 移動アニメーションあり
 * - `warp`: 移動アニメーションなし。通過マスを経由しないため、通過マスの到達\
 *   (`HexStage-cell-reach`)は発行されない
 */
export type ActorMoveKind = 'move' | 'warp'

/**
 * hex グリッド上の actor(player・mob 共通)の情報を保持する store
 *
 * - 表示に使う DOM は actor-elements store が持つ
 * - player・mob を区別せず `actorId` で一元管理する。移動の判定(隣接・進入可否)は
 *   位置を更新する側の責務、ここでは state 更新のみ行う
 */
export type ActorsState = {
  /** actorId ごとの情報 */
  actors: Record<Actor['id'], ActorInfo>
  /** actor を取り除く */
  despawnActor: (actorId: Actor['id']) => void
  /**
   * actor を target セルへ移動する
   *
   * - `options.kind` で移動種別を指定する（省略時は `move`）
   * - 配置されていない actorId では何もしない
   */
  moveActor: (
    actorId: Actor['id'],
    target: HexCell,
    options?: { kind?: ActorMoveKind },
  ) => void
  /**
   * actor の今のアクションを設定する。`undefined` で「何もしていない」に戻す
   *
   * - 配置されていない actorId では何もしない
   */
  setCurrentAction: (
    actorId: Actor['id'],
    action: ActorActionKind | undefined,
  ) => void
  /** actor を新規配置する(既存 actorId の場合は現在セルのみ更新) */
  spawnActor: (actorId: Actor['id'], cell: HexCell) => void
}

export type ActorsStore = StoreApi<ActorsState>
