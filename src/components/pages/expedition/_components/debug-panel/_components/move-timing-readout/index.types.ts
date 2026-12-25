/** 移動の終了時刻の比較（ゲーム内の ms） */
export type MoveTiming = {
  /** マスの中心への到達（`HexStage-cell-reach`）を受けた時刻 */
  arrivedAt: number
  /** GM が決める、そのマスへの移動の企図の終了時刻 */
  gmEndsAt: number
}

/** 最後の到達での比較。到達の前は `undefined` */
export type UseMoveTimingReadoutReturn = MoveTiming | undefined
