export type UseCameraControlsReturn = {
  /** bot を中心に映す時の縮尺（1: 等倍） */
  cameraScale: number
  /** 盤面全体を表示領域に収めているか */
  fitsFloor: boolean
  /** 縮尺のスライダーの変更時。`HexStageHandle.setCameraScale` で反映する */
  handleCameraScaleChange: (scale: number) => void
  /** 全マップ表示の切替時。`HexStageHandle.setFitsFloor` で反映する */
  handleFitsFloorChange: (fitsFloor: boolean) => void
}
