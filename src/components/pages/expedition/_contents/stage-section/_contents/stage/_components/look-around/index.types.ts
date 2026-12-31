import { HexStageHandle } from '@/components/pages/expedition/_stage-components/hex-stage'

export type UseLookAroundReturn = {
  /** 双眼鏡のクリック時。見回しの開始 ⇔ 終了を切り替える */
  handleToggleClick: () => void
  /** bot が動いている（移動・演出・補給等の最中）か。見回しを始められない */
  isBotActing: boolean
  /** 見回し中か */
  isLooking: boolean
  /** 視点をずらす */
  panCamera: HexStageHandle['panCamera']
}
