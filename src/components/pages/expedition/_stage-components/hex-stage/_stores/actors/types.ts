import { StoreApi } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

import { HexCell } from '../../_lib/hex'

/**
 * actor の直近の移動種別
 *
 * - `move`: 移動アニメーションあり
 * - `warp`: 移動アニメーションなし。通過マスを経由しないため、通過マスの到達\
 *   (`HexStage-cell-reach`)は発行されない
 */
export type ActorMoveKind = 'move' | 'warp'

/**
 * hex グリッド上の actor(player・mob 共通)位置を保持する store
 *
 * - player・mob を区別せず `actorId` で一元管理する。player 固有の移動検証(隣接判定・
 *   進入可否)は `useHexMove` の責務、ここでは state 更新のみ行う
 */
export type ActorsState = {
  /** actorId ごとの現在セル */
  actors: Record<Actor['id'], HexCell>
  /** actor を取り除く */
  despawnActor: (actorId: Actor['id']) => void
  /**
   * actor の移動中の項目を外す
   *
   * - 1 マスの移動の終了を伝える。HexStage の外側（expedition の GM 等）が呼ぶ
   */
  endMove: (actorId: Actor['id']) => void
  /**
   * actorId ごとの bot と共有する EventTarget
   *
   * - actor の配置（初期配置・`spawnActor`）で生成し、`despawnActor` で取り除く
   * - `Actor` が bot の action の購読先にし、呼び出し元は同じ actorId で引いて
   *   action（EN 切れ演出等）を dispatch する
   */
  eventTargets: Record<Actor['id'], EventTarget>
  /**
   * actor を target セルへ移動する
   *
   * - `options.kind` で移動種別を指定する（省略時は `move`）
   * - `move` では移動中の項目を付け、`warp` では外す（`moving`）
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
  /**
   * actorId ごとの移動中か
   *
   * - `moveActor`（`move`）で付き、`endMove` で外れる。未設定は移動中でない
   * - 画面の移動（CSS transition）の終了でなく、外側が決めた移動の終了で外れる
   */
  moving: Partial<Record<Actor['id'], boolean>>
  /**
   * actorId ごとのオーバーレイ追従先(アンカー) DOM
   *
   * - `ActorsLayer` が actor の位置決め div 内に用意し、`registerOverlayAnchor`
   *   で登録する。`ActorOverlayLayer` がこの DOM の画面上の位置を読み、
   *   `overlayContainers` の各コンテナを追従させる
   */
  overlayAnchors: Partial<Record<Actor['id'], HTMLDivElement>>
  /**
   * actorId ごとのオーバーレイ注入用コンテナ DOM
   *
   * - `ActorOverlayLayer` が floor の 3D 空間(`preserve-3d`)外に用意し、
   *   `registerOverlayContainer` で登録する。呼び出し側はこの DOM へ
   *   `createPortal` で任意の要素（bot 頭上に表示したい UI 等）を注入できる。
   *   actor に紐づく実装のため、props drilling でなく store 経由にした（issue #137）
   * - 3D 空間外に置くのは、floor 内だとブラウザの奥行きヒットテストで
   *   `GeoLayer` のセルにクリックを奪われるため（issue #137）
   */
  overlayContainers: Partial<Record<Actor['id'], HTMLDivElement>>
  /**
   * actorId のオーバーレイ追従先(アンカー) DOM を登録する
   *
   * - `ActorsLayer` の ref コールバックから呼ぶ。unmount 時は `el=null` で呼ばれる
   */
  registerOverlayAnchor: (
    actorId: Actor['id'],
    el: HTMLDivElement | null,
  ) => void
  /**
   * actorId のオーバーレイ注入用コンテナ DOM を登録する
   *
   * - `ActorOverlayLayer` の ref コールバックから呼ぶ。unmount 時は `el=null` で呼ばれる
   *   （`registerVisibilityNode` 等と同じパターン）
   */
  registerOverlayContainer: (
    actorId: Actor['id'],
    el: HTMLDivElement | null,
  ) => void
  /** actor を新規配置する(既存 actorId の場合は上書き) */
  spawnActor: (actorId: Actor['id'], cell: HexCell) => void
}

export type ActorsStore = StoreApi<ActorsState>
