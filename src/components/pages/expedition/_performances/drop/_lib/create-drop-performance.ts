import { renderActorShadow } from '../../../_lib/render-actor-shadow'
import { ActorPerformance } from '../../types'

/** 落ち始めるまでの間（ms、bot の 3D の初回描画を待つ） */
const DELAY_MS = 400
/** 落ち始めてから着地するまで（ms） */
const FALL_MS = 700
/** 指定の高さから着地するまでの時間の係数（ms。高さ（px）の平方根に掛ける） */
const FALL_MS_PER_SQRT_PX = 33
/**
 * 弾みが最も大きくなる落下の高さ（px）
 *
 * - これより高い所からの落下と、登場時の落下は、この高さからの着地として弾ませる
 */
const MAX_IMPACT_HEIGHT_PX = 267
/** 弾みで縦に潰れる最大の割合（減衰前。伸びはこの半分） */
const BOUNCE_RATIO = 0.4
/** 着地で 1 回潰れる時間（ms）。続く伸び・潰れも同じ時間ずつ行う */
const SQUASH_MS = 100
/** 最初の潰れ（と跳ね）の後、弾みが収まるまで（ms） */
const SETTLE_MS = 300
/** 跳ねる高さの、落下の高さに対する割合 */
const HOP_RATIO = 0.09
/** 跳ねる最小の高さ（px）。これより低ければ跳ねずに潰れるだけにする */
const MIN_HOP_HEIGHT_PX = 3
/**
 * 足元の高さ（本体を包む要素の上端からの割合）
 *
 * - 伸び縮みの基準にし、足を床から離さない
 * - bot のカメラの設定から求めた値
 */
const FOOT_ORIGIN = 'center 88%'

/** 指定の高さ（px）から着地するまでの時間（ms）を返す（重力は一定） */
const getFallMs = (height: number): number =>
  FALL_MS_PER_SQRT_PX * Math.sqrt(height)

/**
 * 着地の弾みで縦に伸びる割合（負で潰れる）を返す
 *
 * - 潰れから始め、伸び縮みを弱めながら元の形へ戻す
 * - 着地の速さ（落ちた高さの平方根）に比例して大きくする
 *
 * @param elapsedMs 着地からの経過時間（ms）
 * @param durationMs 着地から収まるまでの時間（ms）
 * @param impactHeight 落ちた高さ（px）
 */
const getStretch = (
  elapsedMs: number,
  durationMs: number,
  impactHeight: number,
): number => {
  /** 弾みの揺れ（負で潰れ、正で伸び） */
  const swing =
    -BOUNCE_RATIO *
    Math.sqrt(impactHeight / MAX_IMPACT_HEIGHT_PX) *
    (1 - elapsedMs / durationMs) ** 2 *
    Math.sin((elapsedMs / SQUASH_MS) * Math.PI)

  // 伸びは半分に抑える（大きく伸ばすと、傾いた床の上では頭の上端が欠ける）
  return swing > 0 ? swing / 2 : swing
}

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
 * - 着地が速いほど大きく弾み、十分に速ければ 1 回小さく跳ねる
 * - 床へ近づくと影が現れ、着地に向けて大きく濃くなる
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
  const fallMs = isEntrance ? FALL_MS : getFallMs(height)
  /** 弾みの大きさを決める、落ちた高さ（px） */
  const impactHeight = Math.min(
    height ?? MAX_IMPACT_HEIGHT_PX,
    MAX_IMPACT_HEIGHT_PX,
  )
  /** 落ちた高さに応じた跳ねる高さ（px、最小の高さで切り捨てる前） */
  const rawHopHeight = impactHeight * HOP_RATIO
  /** 跳ねる高さ（px、跳ねなければ 0） */
  const hopHeight = rawHopHeight < MIN_HOP_HEIGHT_PX ? 0 : rawHopHeight
  /** 跳ねてから次に着地するまで（ms、上りと下り） */
  const hopMs = 2 * getFallMs(hopHeight)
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
    durationMs: delayMs + fallMs + SQUASH_MS + hopMs + SETTLE_MS,
    finish: ({ body, shadow }) => {
      body.style.transform = ''
      body.style.transformOrigin = ''
      renderActorShadow(shadow, 0)
      setTopOpen(false)
      // 描画が詰まり、着地の描画を通らずに終わった場合に備える
      lowerArms()
    },
    id,
    render: (elapsedMs, { anchor, body, shadow }) => {
      // 落ち始める前: 画面の外で待つ（カメラの位置が決まる前のため、距離は測らない）
      if (elapsedMs < delayMs) {
        body.style.transform = 'translateY(-200vh)'
        renderActorShadow(shadow, Infinity)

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

      // 着地した: 腕を下げ、弾ませる
      if (isLanded) {
        lowerArms()

        /** 着地してからの経過時間（ms） */
        const landedMs = elapsedMs - delayMs - fallMs
        /** 跳ね始めてからの経過時間（ms、負なら最初の潰れの間） */
        const hopElapsedMs = landedMs - SQUASH_MS
        /** 跳ねて床から離れているか */
        const isHopping = hopElapsedMs >= 0 && hopElapsedMs < hopMs

        // 跳ねている: 重力に従って上がり、下りる
        if (isHopping) {
          /** 跳ねの割合（0〜1） */
          const hopProgress = hopElapsedMs / hopMs
          /** 床からの高さ（px） */
          const bodyHeight = 4 * hopHeight * hopProgress * (1 - hopProgress)

          body.style.transform = `translateY(${-bodyHeight}px)`
          renderActorShadow(shadow, bodyHeight)

          return
        }

        /** 跳ねた後の、2 回目の着地をしたか */
        const isLandedAgain = hopHeight > 0 && hopElapsedMs >= hopMs
        /** 縦に伸びる割合（負で潰れる） */
        const stretch = isLandedAgain
          ? getStretch(hopElapsedMs - hopMs, SETTLE_MS, hopHeight)
          : getStretch(landedMs, SQUASH_MS + SETTLE_MS, impactHeight)

        body.style.transformOrigin = FOOT_ORIGIN
        // 横は縦の逆へ半分だけ変え、体積を保つように見せる
        body.style.transform = `scale(${1 - stretch / 2}, ${1 + stretch})`
        renderActorShadow(shadow, 0)

        return
      }

      /** 床からの高さ（px）。重力による加速で、落ちた距離は時間の 2 乗に比例する */
      const bodyHeight = distance * (1 - progress ** 2)

      body.style.transform = `translateY(${-bodyHeight}px)`
      renderActorShadow(shadow, bodyHeight)
    },
  }
}
