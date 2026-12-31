import { RefObject, useCallback, useRef } from 'react'

import { CameraSettings, Offset } from '../_lib/camera-fit'
import { CAMERA_SCALE } from '../constants'

type UseCameraControlReturn = {
  /** カメラの設定（`useEffectFollowCamera` が毎フレーム読む） */
  cameraSettingsRef: RefObject<CameraSettings>
  /** 視点を、表示領域の大きさに対する割合だけずらす */
  panCamera: (ratio: Offset) => void
  /** 視点を bot の中心へ戻す */
  resetCameraPan: () => void
  /** 縮尺を設定する */
  setCameraScale: (scale: number) => void
  /** 盤面全体を表示領域に収めるかを切り替える */
  setFitsFloor: (fitsFloor: boolean) => void
}

/**
 * カメラの縮尺・映す範囲・視点のずれを ref 経由で制御する
 *
 * - React state を持たないため、変更でセル群は再レンダリングされない
 * - 縮尺は `CAMERA_SCALE` の範囲にクランプする
 * - 視点のずれは `useEffectFollowCamera` が表示中のマスの中に留める
 *
 * @param viewportRef 表示領域の要素の ref
 */
export const useCameraControl = (
  viewportRef: RefObject<HTMLDivElement | null>,
): UseCameraControlReturn => {
  const cameraSettingsRef = useRef<CameraSettings>({
    fitsFloor: false,
    pan: { x: 0, y: 0 },
    scale: CAMERA_SCALE.default,
  })

  const panCamera = useCallback(
    (ratio: Offset) => {
      /** 表示領域の要素 */
      const viewport = viewportRef.current

      if (!viewport) return

      const { pan } = cameraSettingsRef.current
      cameraSettingsRef.current.pan = {
        x: pan.x + viewport.offsetWidth * ratio.x,
        y: pan.y + viewport.offsetHeight * ratio.y,
      }
    },
    [viewportRef],
  )

  const resetCameraPan = useCallback(() => {
    cameraSettingsRef.current.pan = { x: 0, y: 0 }
  }, [])

  const setCameraScale = useCallback((scale: number) => {
    cameraSettingsRef.current.scale = Math.min(
      Math.max(scale, CAMERA_SCALE.min),
      CAMERA_SCALE.max,
    )
  }, [])

  const setFitsFloor = useCallback((fitsFloor: boolean) => {
    cameraSettingsRef.current.fitsFloor = fitsFloor
  }, [])

  return {
    cameraSettingsRef,
    panCamera,
    resetCameraPan,
    setCameraScale,
    setFitsFloor,
  }
}
