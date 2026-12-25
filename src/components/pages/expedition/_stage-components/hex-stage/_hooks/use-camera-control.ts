import { RefObject, useCallback, useRef } from 'react'

import { CameraSettings } from '../_lib/camera-fit'
import { CAMERA_SCALE } from '../constants'

type UseCameraControlReturn = {
  /** カメラの設定（`useEffectFollowCamera` が毎フレーム読む） */
  cameraSettingsRef: RefObject<CameraSettings>
  /** 縮尺を設定する */
  setCameraScale: (scale: number) => void
  /** 盤面全体を表示領域に収めるかを切り替える */
  setFitsFloor: (fitsFloor: boolean) => void
}

/**
 * カメラの縮尺・映す範囲を ref 経由で制御する
 *
 * - React state を持たないため、変更でセル群は再レンダリングされない
 * - 縮尺は `CAMERA_SCALE` の範囲にクランプする
 */
export const useCameraControl = (): UseCameraControlReturn => {
  const cameraSettingsRef = useRef<CameraSettings>({
    fitsFloor: false,
    scale: CAMERA_SCALE.default,
  })

  const setCameraScale = useCallback((scale: number) => {
    cameraSettingsRef.current.scale = Math.min(
      Math.max(scale, CAMERA_SCALE.min),
      CAMERA_SCALE.max,
    )
  }, [])

  const setFitsFloor = useCallback((fitsFloor: boolean) => {
    cameraSettingsRef.current.fitsFloor = fitsFloor
  }, [])

  return { cameraSettingsRef, setCameraScale, setFitsFloor }
}
