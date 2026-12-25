/** カメラの設定 */
export type CameraSettings = {
  /** 盤面全体を表示領域に収めるか（`true` の間、`scale` は使わない） */
  fitsFloor: boolean
  /** bot を中心に映す時の縮尺（1: 等倍） */
  scale: number
}

/** 幅と高さ (px) */
type Size = {
  /** 高さ (px) */
  height: number
  /** 幅 (px) */
  width: number
}

/**
 * 中身が表示領域に収まる縮尺を求める
 *
 * - 等倍で収まる場合は拡大せず 1 を返す
 * - 大きさがない（未描画等）場合も 1 を返す
 *
 * @param viewport 表示領域の大きさ
 * @param content 中身の等倍での大きさ
 */
export const computeFitScale = (viewport: Size, content: Size): number => {
  /** どちらかの大きさがまだないか */
  const isUnmeasured = [viewport, content].some(
    ({ height, width }) => height <= 0 || width <= 0,
  )

  // 未描画等で測れない: 等倍のままにする
  if (isUnmeasured) return 1

  return Math.min(
    1,
    viewport.width / content.width,
    viewport.height / content.height,
  )
}
