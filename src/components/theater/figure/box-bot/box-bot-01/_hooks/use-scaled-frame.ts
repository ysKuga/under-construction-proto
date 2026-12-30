import { useFrame } from '@react-three/fiber'

/**
 * 1 フレームで進める時間の上限（秒）
 *
 * - 描画が詰まった直後に、動きが一気に進むのを防ぐ
 * - ゲーム内の時計（`src/features/action-timeline` の `MAX_FRAME_DELTA_MS`）と同じ値
 */
const MAX_FRAME_DELTA_SEC = 0.1

/**
 * 時間の進む速さを反映した `useFrame`
 *
 * - callback の `dt` へ `timeScale` を掛けて渡す。0 なら経過しないため、動きはその姿勢で止まる
 * - 1 フレームの経過は `MAX_FRAME_DELTA_SEC` で頭打ちにする
 *
 * @param timeScale 時間の進む速さ（1: 等倍、0: 停止）
 * @param callback 毎フレームの処理。`dt` は反映済みの経過時間（秒）
 */
export const useScaledFrame = (
  timeScale: number,
  callback: (dt: number) => void,
): void => {
  useFrame((_, dt) => callback(Math.min(dt, MAX_FRAME_DELTA_SEC) * timeScale))
}
