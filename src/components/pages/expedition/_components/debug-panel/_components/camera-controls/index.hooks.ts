import { useCallback, useState } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { CAMERA_SCALE } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { UseCameraControlsReturn } from './index.types'

/** カメラの操作の表示値を持ち、変更を `HexStageHandle` へ伝える */
export const useCameraControls = (): UseCameraControlsReturn => {
  const hexStageHandleRef = useHexStageHandleRef()
  /** bot を中心に映す時の縮尺（1: 等倍） */
  const [cameraScale, setCameraScale] = useState<number>(CAMERA_SCALE.default)
  /** 盤面全体を表示領域に収めているか */
  const [fitsFloor, setFitsFloor] = useState(false)

  /** 縮尺を表示値とカメラへ反映する */
  const handleCameraScaleChange = useCallback(
    (scale: number) => {
      setCameraScale(scale)
      hexStageHandleRef.current?.setCameraScale(scale)
    },
    [hexStageHandleRef],
  )

  /** 全マップ表示の切替を表示値とカメラへ反映する */
  const handleFitsFloorChange = useCallback(
    (nextFitsFloor: boolean) => {
      setFitsFloor(nextFitsFloor)
      hexStageHandleRef.current?.setFitsFloor(nextFitsFloor)
    },
    [hexStageHandleRef],
  )

  return {
    cameraScale,
    fitsFloor,
    handleCameraScaleChange,
    handleFitsFloorChange,
  }
}
