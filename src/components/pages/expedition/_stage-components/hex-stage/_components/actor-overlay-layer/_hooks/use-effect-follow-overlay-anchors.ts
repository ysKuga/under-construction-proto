import { RefObject, useEffect } from 'react'

import { useActorElementsStoreApi } from '../../../_stores/actor-elements'

/**
 * 各 actor のオーバーレイコンテナを、対応するアンカーの画面上の位置へ毎フレーム追従させる
 *
 * - アンカー(floor の 3D 空間内、bot の位置決め div 内)の `getBoundingClientRect`
 *   から `layerRef` 基準の相対座標を求め、コンテナの `transform` へ直書きする。
 *   bot のセル間移動(CSS transition)・floor の tilt 変更のどちらにも、
 *   CSS の継承でなく実測で追従する
 * - コンテナは拡縮しないため、アンカーの等倍の幅の中央を画面上の幅の中央へ合わせる
 *   （カメラの縮尺を変えても、吹き出しが bot の頭の中央からずれないように）
 * - 子要素を持たないコンテナ(注入なし)は計測をスキップする
 * - 前回と同じ値なら書込みをスキップする
 *
 * @param layerRef コンテナ群の親(座標原点)となる要素の ref
 */
export const useEffectFollowOverlayAnchors = (
  layerRef: RefObject<HTMLDivElement | null>,
) => {
  const actorElementsStoreApi = useActorElementsStoreApi()

  useEffect(() => {
    // rAF ループでアンカー位置を実測し、コンテナの transform へ反映する
    const lastTransforms = new Map<HTMLDivElement, string>()
    let handle = 0

    const tick = () => {
      const layer = layerRef.current
      const { elements } = actorElementsStoreApi.getState()

      if (layer) {
        const layerRect = layer.getBoundingClientRect()

        for (const actorElements of Object.values(elements)) {
          const { anchor, container } = actorElements ?? {}

          if (!container || !anchor || container.childElementCount === 0) {
            continue
          }

          const anchorRect = anchor.getBoundingClientRect()
          /** アンカーの等倍の幅を、画面上の幅の中央へ合わせた時の左端 (px) */
          const left =
            anchorRect.left + (anchorRect.width - anchor.offsetWidth) / 2
          const transform = `translate(${left - layerRect.left}px, ${anchorRect.top - layerRect.top}px)`

          if (lastTransforms.get(container) !== transform) {
            container.style.transform = transform
            lastTransforms.set(container, transform)
          }
        }
      }

      handle = requestAnimationFrame(tick)
    }

    handle = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(handle)
  }, [actorElementsStoreApi, layerRef])
}
