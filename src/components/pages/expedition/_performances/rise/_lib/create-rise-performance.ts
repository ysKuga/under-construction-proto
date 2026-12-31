import { setActorHeight } from '../../../_lib/set-actor-height'
import { getDistanceToWindowTop } from '../../_lib/get-distance-to-window-top'
import { ActorPerformance } from '../../types'

/** 上がり始めてから画面の上へ出るまで（ms） */
const RISE_MS = 700

/** `createRisePerformance` の引数 */
type RisePerformanceOptions = {
  /** 表示領域の上を開けるかを切り替える（開けないと、表示領域の上端で切れる） */
  setTopOpen: (isTopOpen: boolean) => void
}

/**
 * 上昇の演出を作る
 *
 * - 床から、ブラウザの画面のすぐ上まで加速しながら上げる
 * - 終わっても床へ戻さない。盤面の初期化までの間に、床の bot が一瞬見えるのを防ぐ
 *
 * @param options 表示領域の切替
 */
export const createRisePerformance = ({
  setTopOpen,
}: RisePerformanceOptions): ActorPerformance => {
  /** 上がる距離（px、拡縮前）。上がり始める時に測る */
  let distance: number | undefined

  return {
    durationMs: RISE_MS,
    finish: ({ anchor, body }) => {
      // 描画が詰まり、最後まで描かずに終わった場合に備える
      setActorHeight(body, distance ?? getDistanceToWindowTop(anchor))
      setTopOpen(false)
    },
    id: 'rise',
    render: (elapsedMs, { anchor, body }) => {
      // 上がり始めた: 距離を測り、表示領域の上を開ける
      if (distance === undefined) {
        distance = getDistanceToWindowTop(anchor)
        setTopOpen(true)
      }

      setActorHeight(body, distance * (elapsedMs / RISE_MS) ** 2)
    },
  }
}
