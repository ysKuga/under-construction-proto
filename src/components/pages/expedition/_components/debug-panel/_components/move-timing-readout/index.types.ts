/** 移動の終了時刻の比較（ゲーム内の ms） */
export type MoveTiming = {
  /** 演出の到着（`HexStage-move-stop`）を受けた時刻 */
  arrivedAt: number
  /** GM が決める、最後の移動の企図の終了時刻 */
  gmEndsAt: number
}

/** 最後の停止での比較。停止の前は `undefined` */
export type UseMoveTimingReadoutReturn = MoveTiming | undefined
