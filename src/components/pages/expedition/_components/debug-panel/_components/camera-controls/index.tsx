'use client'

import { CAMERA_SCALE } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { SLIDER_LABEL_CLASS_NAME } from '../../../../constants'
import { DEBUG_CHECKBOX_LABEL_CLASS_NAME } from '../../index.constants'

import { useCameraControls } from './index.hooks'

/**
 * カメラの操作（全マップ表示の切替・縮尺のスライダー）
 *
 * - `HexStageHandle` で盤面へ直接反映する（盤面の再レンダリングなし）
 * - 全マップ表示中は縮尺が自動で決まるため、スライダーを無効にする（値は保ち、解除で戻る）
 * - 表示値の変化は本コンポーネント内に閉じ、デバッグ要素全体を再レンダリングさせない
 */
export const CameraControls = () => {
  const {
    cameraScale,
    fitsFloor,
    handleCameraScaleChange,
    handleFitsFloorChange,
  } = useCameraControls()

  return (
    <>
      <label className={DEBUG_CHECKBOX_LABEL_CLASS_NAME}>
        <input
          checked={fitsFloor}
          onChange={(event) => handleFitsFloorChange(event.target.checked)}
          type="checkbox"
        />
        全マップ表示
      </label>
      <label className={SLIDER_LABEL_CLASS_NAME}>
        縮尺{' '}
        <input
          disabled={fitsFloor}
          max={CAMERA_SCALE.max}
          min={CAMERA_SCALE.min}
          onChange={(event) =>
            handleCameraScaleChange(Number(event.target.value))
          }
          step={0.1}
          type="range"
          value={cameraScale}
        />{' '}
        {fitsFloor ? '自動' : `${cameraScale.toFixed(1)}倍`}
      </label>
    </>
  )
}
