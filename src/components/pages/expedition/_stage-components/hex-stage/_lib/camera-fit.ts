/** カメラの設定 */
export type CameraSettings = {
  /** 盤面全体を表示領域に収めるか（`true` の間、`scale` は使わず、`pan` は 0 に戻る） */
  fitsFloor: boolean
  /** bot の中心から視点をずらす量（画面上の px） */
  pan: Offset
  /** bot を中心に映す時の縮尺（1: 等倍） */
  scale: number
}

/** 横と縦の量 */
export type Offset = {
  /** 横（右が正） */
  x: number
  /** 縦（下が正） */
  y: number
}

/** 視点が目標のずれへ近づく速さの時定数 (ms)。小さいほど速い */
const PAN_TIME_CONSTANT_MS = 80

/** 画面上の矩形のうち、中心・端の計算に使う値 */
type Rect = Pick<DOMRect, 'bottom' | 'left' | 'right' | 'top'>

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

/**
 * 視点が盤面の外へ出ないよう、ずらす量を制限する
 *
 * - ずらさない位置（bot の中心）は、盤面の外でも常に許す（奥のマスの bot の中心は床より上に出るため）
 *
 * @param pan ずらす量
 * @param target bot の画面上の矩形
 * @param floor 床の画面上の矩形
 */
export const clampPan = (pan: Offset, target: Rect, floor: Rect): Offset => {
  /** bot の中心 X */
  const centerX = (target.left + target.right) / 2
  /** bot の中心 Y */
  const centerY = (target.top + target.bottom) / 2

  return {
    x: Math.min(
      Math.max(pan.x, Math.min(0, floor.left - centerX)),
      Math.max(0, floor.right - centerX),
    ),
    y: Math.min(
      Math.max(pan.y, Math.min(0, floor.top - centerY)),
      Math.max(0, floor.bottom - centerY),
    ),
  }
}

/**
 * 今のずれを、経過時間の分だけ目標のずれへ近づける
 *
 * - 残りが 0.5px 未満になったら目標に揃える
 *
 * @param current 今のずれ
 * @param target 目標のずれ
 * @param elapsedMs 経過時間 (ms)
 */
export const approachPan = (
  current: Offset,
  target: Offset,
  elapsedMs: number,
): Offset => {
  /** 残りのうち、今回進む割合 */
  const ratio = 1 - Math.exp(-elapsedMs / PAN_TIME_CONSTANT_MS)
  /** 今回進めた後のずれ */
  const next = {
    x: current.x + (target.x - current.x) * ratio,
    y: current.y + (target.y - current.y) * ratio,
  }
  /** 目標に着いたとみなせるか */
  const isReached = Math.hypot(target.x - next.x, target.y - next.y) < 0.5

  return isReached ? target : next
}
