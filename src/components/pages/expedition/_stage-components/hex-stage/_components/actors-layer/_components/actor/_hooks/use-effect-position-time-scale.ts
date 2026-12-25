import { RefObject, useLayoutEffect } from 'react'

/** 時間の進む速さを合わせる transition のプロパティ */
const POSITION_PROPERTIES = ['left', 'top']

/**
 * actor の描画位置の移動（`left`/`top` の CSS transition）の速さを、時間の進む速さに合わせる
 *
 * - 所要時間（`transition`）でなく再生の速さを変える。移動の途中で変えても、その位置から新しい速さで続く
 * - 0 ならその位置で止まる
 *
 * @param elementRef actor の位置決め要素(`left`/`top` を transition させる要素)
 * @param timeScale 時間の進む速さ（1: 等倍、0: 停止）
 */
export const useEffectPositionTimeScale = (
  elementRef: RefObject<HTMLElement | null>,
  timeScale: number,
): void => {
  // 描画のたび、進行中の移動の再生の速さを合わせる（移動は描画で始まるため、依存配列で絞らない）
  useLayoutEffect(() => {
    for (const animation of elementRef.current?.getAnimations() ?? []) {
      /** 描画位置の移動か（床の傾きの打ち消し等、時計と無関係の transition を除く） */
      const isPositionTransition =
        animation instanceof CSSTransition &&
        POSITION_PROPERTIES.includes(animation.transitionProperty)

      // 描画位置の移動: 再生の速さを合わせる
      if (isPositionTransition) animation.playbackRate = timeScale
    }
  })
}
