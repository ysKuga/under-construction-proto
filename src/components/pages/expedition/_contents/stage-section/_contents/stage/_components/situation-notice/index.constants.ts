import { Notice, Situation } from './index.types'

/** 目的・ゴールの帯を自動で隠すまでの時間（ms） */
const HIDE_AFTER_MS = 4000

/** 状況ごとの帯の内容 */
export const NOTICES: Record<Situation, Notice> = {
  energyOut: { message: 'EN 切れ', tone: 'alert' },
  goal: { hideAfterMs: HIDE_AFTER_MS, message: 'ゴール !', tone: 'goal' },
  purpose: {
    hideAfterMs: HIDE_AFTER_MS,
    message: 'ゴールを探せ',
    tone: 'purpose',
  },
}
