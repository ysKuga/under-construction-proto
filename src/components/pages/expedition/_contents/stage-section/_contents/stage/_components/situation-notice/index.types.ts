import { ComponentProps } from 'react'

import { StageNotice } from './_components/stage-notice'

/** 状況ごとの帯の内容 */
export type Notice = {
  /** 自動で隠すまでの時間（ms）。省略時は隠さない */
  hideAfterMs?: number
  /** 文言 */
  message: string
} & Pick<ComponentProps<typeof StageNotice>, 'tone'>

/**
 * 帯で知らせる状況
 *
 * - `energyOut`: EN 切れで救助が要る
 * - `goal`: ゴールへ着いた
 * - `purpose`: ゴールを目指している
 */
export type Situation = 'energyOut' | 'goal' | 'purpose'

export type UseSituationNoticeReturn = {
  /** 帯のクリック時。隠す */
  handleNoticeClick: () => void
  /** 「目的」ボタンのクリック時。出す ⇔ 隠すを切り替える */
  handleToggleClick: () => void
  /** 今の状況の帯の内容。開始の演出中は `undefined` */
  notice?: Notice
  /** 帯を表示するか */
  visible: boolean
}
