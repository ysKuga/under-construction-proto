import { StoreApi } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

/** actor 1 体の表示に使う DOM */
export type ActorElements = {
  /**
   * オーバーレイ・カメラの追従先(アンカー)
   *
   * - `Actor` が actor の位置決め div 内に用意する。`ActorOverlayLayer` がこの DOM の\
   *   画面上の位置を読み、`container` を追従させる
   */
  anchor?: HTMLDivElement
  /**
   * 本体を包む要素
   *
   * - 演出（登場時の落下等）が動かす。`anchor` は動かないため、カメラ・吹き出しは追わない
   */
  body?: HTMLDivElement
  /**
   * オーバーレイの注入用コンテナ
   *
   * - `ActorOverlayLayer` が floor の 3D 空間(`preserve-3d`)外に用意する。呼び出し側は\
   *   この DOM へ `createPortal` で任意の要素（bot 頭上に表示したい UI 等）を注入できる
   * - 3D 空間外に置くのは、floor 内だとブラウザの奥行きヒットテストで\
   *   `GeoLayer` のセルにクリックを奪われるため（issue #137）
   */
  container?: HTMLDivElement
  /**
   * 床に落ちる影
   *
   * - `body` を動かしても床に残る。演出（登場時の落下等）・持ち上げが大きさ・濃さを変える
   */
  shadow?: HTMLDivElement
}

/**
 * actor(player・mob 共通)の表示に使う DOM を保持する store
 *
 * - 位置・今のアクション等の actor の情報は actors store が持つ
 */
export type ActorElementsState = {
  /** actorId ごとの DOM */
  elements: Partial<Record<Actor['id'], ActorElements>>
  /**
   * actorId の DOM を登録する
   *
   * - ref コールバックから呼ぶ。unmount 時は `el=null` で呼ばれ、登録を解除する\
   *   （actorId の項目は残り、その種類の値が `undefined` になる）
   */
  registerElement: (
    actorId: Actor['id'],
    kind: keyof ActorElements,
    el: HTMLDivElement | null,
  ) => void
}

export type ActorElementsStore = StoreApi<ActorElementsState>
