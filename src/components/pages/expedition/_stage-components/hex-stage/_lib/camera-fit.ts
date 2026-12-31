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

/** 視点の動き */
export type PanMotion = {
  /** 今のずれ (px) */
  pan: Offset
  /** 今の速度 (px/ms) */
  velocity: Offset
}

/** 視点が目標のずれへ近づく速さ (1/ms)。大きいほど速い（0.012 で約 0.5 秒） */
const PAN_SPEED = 0.012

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
 * 視点が表示中のマスの外へ出ないよう、ずらす量を最寄りの表示中のマスまで戻す
 *
 * - ずらさない位置（bot の中心）は、マスの外でも常に許す（奥のマスの bot の中心は床より上に出るため）
 *
 * @param pan ずらす量
 * @param target bot の画面上の矩形
 * @param cells 表示中のマスの画面上の矩形
 */
export const clampPan = (pan: Offset, target: Rect, cells: Rect[]): Offset => {
  /** bot の中心 X */
  const centerX = (target.left + target.right) / 2
  /** bot の中心 Y */
  const centerY = (target.top + target.bottom) / 2
  /** 各マスの中で、視点に最も近い位置までのずれ */
  const candidates = cells.map(({ bottom, left, right, top }) => ({
    x: Math.min(Math.max(pan.x, left - centerX), right - centerX),
    y: Math.min(Math.max(pan.y, top - centerY), bottom - centerY),
  }))
  /** 視点からの距離 */
  const getDistance = ({ x, y }: Offset) => Math.hypot(x - pan.x, y - pan.y)

  return candidates.reduce(
    (nearest, candidate) =>
      getDistance(candidate) < getDistance(nearest) ? candidate : nearest,
    { x: 0, y: 0 },
  )
}

/**
 * 視点の動きを、経過時間の分だけ目標のずれへ進める
 *
 * - ゆっくり動き出し、行き過ぎずに止まる（臨界減衰のばね）。途中で目標が変わっても、今の速度から続く
 * - 残りが 0.5px 未満で、ほぼ止まったら目標に揃える
 *
 * @param motion 今の動き
 * @param target 目標のずれ
 * @param elapsedMs 経過時間 (ms)
 */
export const approachPan = (
  motion: PanMotion,
  target: Offset,
  elapsedMs: number,
): PanMotion => {
  /** 経過時間による減衰 */
  const decay = Math.exp(-PAN_SPEED * elapsedMs)

  /** 1 つの軸を進め、位置と速度を返す */
  const advance = (axis: keyof Offset) => {
    /** 目標からの離れ */
    const distance = motion.pan[axis] - target[axis]
    /** 速度と離れから決まる係数 */
    const slope = motion.velocity[axis] + PAN_SPEED * distance

    return {
      /** 進めた後のずれ (px) */
      position: target[axis] + (distance + slope * elapsedMs) * decay,
      /** 進めた後の速度 (px/ms) */
      velocity: (motion.velocity[axis] - PAN_SPEED * slope * elapsedMs) * decay,
    }
  }

  /** 横の、進めた後のずれと速度 */
  const x = advance('x')
  /** 縦の、進めた後のずれと速度 */
  const y = advance('y')
  /** 目標に着いて止まったとみなせるか */
  const isSettled =
    Math.hypot(target.x - x.position, target.y - y.position) < 0.5 &&
    Math.hypot(x.velocity, y.velocity) < 0.02

  // 着いた: 目標に揃えて止める
  if (isSettled) return { pan: target, velocity: { x: 0, y: 0 } }

  return {
    pan: { x: x.position, y: y.position },
    velocity: { x: x.velocity, y: y.velocity },
  }
}
