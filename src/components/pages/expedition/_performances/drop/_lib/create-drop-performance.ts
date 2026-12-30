import { ActorPerformance } from '../../types'

/** 落ち始めるまでの間（ms、bot の 3D の初回描画を待つ） */
const DELAY_MS = 400
/** 落ち始めてから着地するまで（ms） */
const FALL_MS = 700
/** 指定の高さから着地するまでの時間の係数（ms。高さ（px）の平方根に掛ける） */
const FALL_MS_PER_SQRT_PX = 33
/** 着地してから弾みが収まるまで（ms） */
const BOUNCE_MS = 500
/** 弾みで縦に潰れる最大の割合（減衰前。伸びはこの半分） */
const BOUNCE_RATIO = 0.4
/** 弾みの間に伸び縮みする回数 */
const BOUNCE_COUNT = 2
/**
 * 足元の高さ（本体を包む要素の上端からの割合）
 *
 * - 伸び縮みの基準にし、足を床から離さない
 * - bot のカメラの設定から求めた値
 */
const FOOT_ORIGIN = 'center 88%'

/** `createDropPerformance` の引数 */
type DropPerformanceOptions = {
  /**
   * 落ち始める高さ（px、拡縮前、0 より大きい値）
   *
   * - 省略時はブラウザの画面のすぐ上から落とす（登場時）
   */
  height?: number
  /** 演出の識別子 */
  id: string
  /** 腕を上げる・下げる */
  setArmsUp: (isUp: boolean) => void
  /** 表示領域の上を開けるかを切り替える（開けないと、表示領域の上端で切れる） */
  setTopOpen: (isTopOpen: boolean) => void
}

/**
 * 落下の演出を作る
 *
 * - 指定の高さ、またはブラウザの画面のすぐ上から着地位置まで落とす
 * - 落ちる間は腕を上げ、着地で下げる
 * - 着地で潰れ、伸び縮みしながら元の形へ収まる
 *
 * @param options 落ち始める高さ・識別子・腕と表示領域の切替
 */
export const createDropPerformance = (
  options: DropPerformanceOptions,
): ActorPerformance => {
  const { height, id, setArmsUp, setTopOpen } = options
  /** 登場時の落下か（指定の高さが無い） */
  const isEntrance = height === undefined
  /** 落ち始めるまでの間（ms） */
  const delayMs = isEntrance ? DELAY_MS : 0
  /** 落ち始めてから着地するまで（ms） */
  const fallMs = isEntrance ? FALL_MS : FALL_MS_PER_SQRT_PX * Math.sqrt(height)
  /** 落ちる距離（px、拡縮前）。登場時は落ち始める時に測る */
  let distance = height
  /** 腕を上げているか（落ち始めてから着地するまで） */
  let isArmsUp = false
  /** 落ち始めたか */
  let isStarted = false

  /** 腕を下げる */
  const lowerArms = () => {
    // 腕を上げていない: 何もしない
    if (!isArmsUp) return

    isArmsUp = false
    setArmsUp(false)
  }

  return {
    durationMs: delayMs + fallMs + BOUNCE_MS,
    finish: ({ body }) => {
      body.style.transform = ''
      body.style.transformOrigin = ''
      setTopOpen(false)
      // 描画が詰まり、着地の描画を通らずに終わった場合に備える
      lowerArms()
    },
    id,
    render: (elapsedMs, { anchor, body }) => {
      // 落ち始める前: 画面の外で待つ（カメラの位置が決まる前のため、距離は測らない）
      if (elapsedMs < delayMs) {
        body.style.transform = 'translateY(-200vh)'

        return
      }

      // 落ち始めた: 表示領域の上を開け、腕を上げ始める
      if (!isStarted) {
        isStarted = true
        isArmsUp = true
        setTopOpen(true)
        setArmsUp(true)
      }

      // 距離が決まっていない（登場時）: 画面の上端のすぐ外までの距離を、画面上の拡縮を除いて測る
      if (distance === undefined) {
        const { bottom, height: anchorHeight } = anchor.getBoundingClientRect()

        distance = bottom / (anchorHeight / anchor.offsetHeight)
      }

      /** 落ち始めてからの割合（0〜1） */
      const progress = (elapsedMs - delayMs) / fallMs

      /** 着地したか */
      const isLanded = progress >= 1

      // 着地した: 腕を下げ、潰れから始め、伸び縮みを弱めながら元の形へ戻す
      if (isLanded) {
        lowerArms()

        /** 着地してからの割合（0〜1） */
        const bounceProgress = (elapsedMs - delayMs - fallMs) / BOUNCE_MS
        /** 弾みの揺れ（負で潰れ、正で伸び） */
        const swing =
          -BOUNCE_RATIO *
          (1 - bounceProgress) ** 2 *
          Math.sin(bounceProgress * BOUNCE_COUNT * 2 * Math.PI)
        /**
         * 縦に伸びる割合（負で潰れる）
         *
         * - 伸びは半分に抑える（大きく伸ばすと、傾いた床の上では頭の上端が欠ける）
         */
        const stretch = swing > 0 ? swing / 2 : swing

        body.style.transformOrigin = FOOT_ORIGIN
        // 横は縦の逆へ半分だけ変え、体積を保つように見せる
        body.style.transform = `scale(${1 - stretch / 2}, ${1 + stretch})`

        return
      }

      // 重力による加速: 落ちた距離は時間の 2 乗に比例する
      body.style.transform = `translateY(${-distance * (1 - progress ** 2)}px)`
    },
  }
}
