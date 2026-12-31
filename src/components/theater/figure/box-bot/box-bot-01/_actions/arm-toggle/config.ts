/** arm-toggle action の発火イベント名 (外部 dispatch から左右の腕を上げ下げトグル) */
export const ACTION_ARM_TOGGLE = 'BoxBot-action-arm-toggle'

/** トグル対象の腕 */
export type ArmSide = 'both' | 'left' | 'right'

/** 腕の上げ下げの設定 */
export type ArmToggleConfig = {
  /** `approach` の減衰係数 (大きいほど速く目標角へ寄る) */
  approachRate: number
  /** 両腕を上げた状態で始めるか（最初の描画から上げておく） */
  initialUp: boolean
  /** 下げ位置からの持ち上げ角 (rad、肩を支点にした z 軸回転の絶対量) */
  upDelta: number
}

/**
 * 腕トグル 1 回ごとの上書きパラメータ
 *
 * - dispatch(`useBoxBotActionDispatcher().armToggle(...)`)時に指定する
 * - `side` 省略時は `'both'`
 * - `approachRate` 省略時は `host.config.approachRate`
 * - `upDelta` 省略時は `host.config.upDelta`
 */
export type ArmToggleOverride = {
  /** `approach` の減衰係数。この回のみ有効で、以後のトグルへ引き継がない */
  approachRate?: number
  /** 上げるか（`true`: 上げる、`false`: 下げる）。省略時は今の状態から反転する */
  isUp?: boolean
  /** どの腕をトグルするか。省略時は両腕 */
  side?: ArmSide
  /** 下げ位置からの持ち上げ角 (rad)。以後のトグルにも引き継ぐ */
  upDelta?: number
}

/** `host.config`(arm-toggle)の既定値。`actionConfig.armToggle` で部分上書きできる */
export const ARM_TOGGLE_DEFAULTS: ArmToggleConfig = {
  approachRate: 9,
  initialUp: false,
  upDelta: 1.75,
}
