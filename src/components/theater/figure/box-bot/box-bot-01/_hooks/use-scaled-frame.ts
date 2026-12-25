import { useFrame } from '@react-three/fiber'

/**
 * 時間の進む速さを反映した `useFrame`
 *
 * - callback の `dt` へ `timeScale` を掛けて渡す。0 なら経過しないため、動きはその姿勢で止まる
 *
 * @param timeScale 時間の進む速さ（1: 等倍、0: 停止）
 * @param callback 毎フレームの処理。`dt` は反映済みの経過時間（秒）
 */
export const useScaledFrame = (
  timeScale: number,
  callback: (dt: number) => void,
): void => {
  useFrame((_, dt) => callback(dt * timeScale))
}
