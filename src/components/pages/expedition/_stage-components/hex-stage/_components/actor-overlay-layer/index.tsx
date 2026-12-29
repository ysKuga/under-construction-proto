import { memo, useRef } from 'react'
import { shallow } from 'zustand/shallow'

import { useActorElementsStore } from '../../_stores/actor-elements'

import { useEffectFollowOverlayAnchors } from './_hooks/use-effect-follow-overlay-anchors'

/**
 * actor ごとのオーバーレイ注入用コンテナを floor の 3D 空間外に並べるレイヤー
 *
 * - floor(`rotateX` + `preserve-3d`)内に置くと、ブラウザの奥行きヒットテストで
 *   `GeoLayer` のセルにクリックを奪われる(見た目の重なり順に従わない)ため、
 *   floor の外(scene の後ろ)へ配置する（issue #137）
 * - `ActorsLayer` が登録したアンカーごとにコンテナを用意し、actor-elements store へ
 *   登録する。呼び出し側は、その `container` へ `createPortal` で要素を注入する
 * - コンテナの原点はアンカー(bot の位置決め div)の画面上の左上。追従は
 *   `useEffectFollowOverlayAnchors` が rAF で実測して行う。floor の外にあるため
 *   tilt・perspective の影響は受けない(遠近による拡縮もしない)
 * - レイヤー自身は大きさ 0 で、下の要素のクリックを妨げない
 */
export const ActorOverlayLayer = memo(() => {
  /**
   * アンカーを持つ actorId の一覧
   *
   * - コンテナの登録で `elements` が変わっても再レンダリングしないよう、一覧のみ購読する\
   *   （再レンダリングすると ref が登録し直され、更新が止まらなくなる）
   */
  const anchoredActorIds = useActorElementsStore(
    (state) =>
      Object.keys(state.elements).filter((id) => state.elements[id]?.anchor),
    shallow,
  )
  /** コンテナの DOM を store へ登録する */
  const registerElement = useActorElementsStore(
    (state) => state.registerElement,
  )
  /** コンテナ群の座標原点となるレイヤー要素 */
  const layerRef = useRef<HTMLDivElement>(null)

  useEffectFollowOverlayAnchors(layerRef)

  return (
    <div ref={layerRef} style={{ left: 0, position: 'absolute', top: 0 }}>
      {anchoredActorIds.map((actorId) => (
        <div
          key={actorId}
          ref={(el) => registerElement(actorId, 'container', el)}
          style={{
            left: 0,
            pointerEvents: 'none',
            position: 'absolute',
            top: 0,
          }}
        />
      ))}
    </div>
  )
})

ActorOverlayLayer.displayName = 'ActorOverlayLayer'
