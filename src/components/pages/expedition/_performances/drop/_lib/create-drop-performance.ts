import { ActorPerformance } from '../../types'

/** 落ち始めるまでの間（ms、bot の 3D の初回描画を待つ） */
const DELAY_MS = 400
/** 落ち始めてから着地するまで（ms） */
const FALL_MS = 700

/**
 * 登場時の落下の演出を作る
 *
 * - ブラウザの画面のすぐ上から着地位置まで落とす
 *
 * @param setTopOpen 表示領域の上を開けるかを切り替える（開けないと、表示領域の上端で切れる）
 */
export const createDropPerformance = (
  setTopOpen: (isTopOpen: boolean) => void,
): ActorPerformance => {
  /** 落ちる距離（px、拡縮前）。落ち始める時に測る */
  let distance: number | undefined

  return {
    durationMs: DELAY_MS + FALL_MS,
    finish: ({ body }) => {
      body.style.transform = ''
      setTopOpen(false)
    },
    id: 'drop',
    render: (elapsedMs, { anchor, body }) => {
      // 落ち始める前: 画面の外で待つ（カメラの位置が決まる前のため、距離は測らない）
      if (elapsedMs <= DELAY_MS) {
        body.style.transform = 'translateY(-200vh)'

        return
      }

      // 落ち始めた: 画面の上端のすぐ外までの距離を、画面上の拡縮を除いて測る
      if (distance === undefined) {
        const { bottom, height } = anchor.getBoundingClientRect()

        distance = bottom / (height / anchor.offsetHeight)
        setTopOpen(true)
      }

      /** 落ち始めてからの割合（0〜1） */
      const progress = (elapsedMs - DELAY_MS) / FALL_MS

      // 重力による加速: 落ちた距離は時間の 2 乗に比例する
      body.style.transform = `translateY(${-distance * (1 - progress ** 2)}px)`
    },
  }
}
