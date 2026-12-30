import { StoreApi } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

import { HexCell } from '../../_lib/hex'

/**
 * actor が今行っているアクションの種類
 *
 * - `energy-out`: EN 切れの予防姿勢。EN が戻って復帰するまで続く
 * - `move`: セル間の移動。経路に沿った移動では、途中のマスでも途切れない
 */
export type ActorActionKind = 'energy-out' | 'move'

/**
 * actor の直近の移動種別
 *
 * - `move`: 移動アニメーションあり
 * - `warp`: 移動アニメーションなし。通過マスを経由しないため、通過マスの到達\
 *   (`HexStage-cell-reach`)は発行されない
 */
export type ActorMoveKind = 'move' | 'warp'

/**
 * hex グリッド上の actor(player・mob 共通)位置・今のアクションを保持する store
 *
 * - 表示に使う DOM は actor-elements store が持つ
 * - player・mob を区別せず `actorId` で一元管理する。移動の判定(隣接・進入可否)は
 *   位置を更新する側の責務、ここでは state 更新のみ行う
 */
export type ActorsState = {
  /** actorId ごとの現在セル */
  actors: Record<Actor['id'], HexCell>
  /**
   * actorId ごとの今のアクション。何もしていなければ項目が無い
   *
   * - actor の行動を決める側が書き、描画の側は読むのみ
   */
  currentActions: Partial<Record<Actor['id'], ActorActionKind>>
  /** actor を取り除く */
  despawnActor: (actorId: Actor['id']) => void
  /**
   * actorId ごとの bot と共有する EventTarget
   *
   * - actor の配置（初期配置・`spawnActor`）で生成し、`despawnActor` で取り除く
   * - `Actor` が bot の action の購読先にし、呼び出し元は同じ actorId で引いて
   *   action（腕上げ等）を dispatch する
   */
  eventTargets: Record<Actor['id'], EventTarget>
  /**
   * actor を target セルへ移動する
   *
   * - `options.kind` で移動種別を指定する（省略時は `move`）
   */
  moveActor: (
    actorId: Actor['id'],
    target: HexCell,
    options?: { kind?: ActorMoveKind },
  ) => void
  /**
   * actorId ごとの直近の移動種別
   *
   * - `ActorsLayer` が位置の transition の有無を切り替えるのに使う。未設定は `move` 扱い
   */
  moveKinds: Partial<Record<Actor['id'], ActorMoveKind>>
  /** actor の今のアクションを設定する。`undefined` で「何もしていない」に戻す */
  setCurrentAction: (
    actorId: Actor['id'],
    action: ActorActionKind | undefined,
  ) => void
  /** actor を新規配置する(既存 actorId の場合は上書き) */
  spawnActor: (actorId: Actor['id'], cell: HexCell) => void
}

export type ActorsStore = StoreApi<ActorsState>
