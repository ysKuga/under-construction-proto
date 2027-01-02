import { useEffect, useState } from 'react'

import { NOTICES } from '../index.constants'
import { Notice, UseSituationNoticeReturn } from '../index.types'

/**
 * 帯の表示の状態と、表示する内容を持つ
 *
 * - 内容（状況）が変わるたびに出す
 *   - EN 切れの解消時は出さずに隠す。消える間は EN 切れの内容のままにする
 * - `hideAfterMs` があれば、出してからその時間で隠す
 *
 * @param notice 今の状況の帯の内容
 */
export const useNoticeVisible = (
  notice: Notice | undefined,
): Pick<
  UseSituationNoticeReturn,
  'handleNoticeClick' | 'handleToggleClick' | 'notice' | 'visible'
> => {
  /** 帯を表示するか */
  const [visible, setVisible] = useState(false)
  /** 前回の描画時の状況の内容 */
  const [previousNotice, setPreviousNotice] = useState<Notice>()
  /** 帯に表示する内容 */
  const [shownNotice, setShownNotice] = useState<Notice>()

  /** 状況が変わったか */
  const isNoticeChanged = notice !== previousNotice
  /** EN 切れが解消して目的へ戻ったか */
  const isEnergyRestored =
    previousNotice === NOTICES.energyOut && notice === NOTICES.purpose

  // 状況が変わった: 帯を出す。EN 切れの解消時は隠す（描画中に state を揃え、前の表示の状態での描画を挟まない）
  if (isNoticeChanged) {
    setPreviousNotice(notice)
    setVisible(!isEnergyRestored)

    // EN 切れの解消以外: 内容を差し替える（解消時は、消える間に目的の文言を見せない）
    if (!isEnergyRestored) setShownNotice(notice)
  }

  // 時間で隠す帯を、出してから一定時間で隠す
  useEffect(() => {
    /** 時間で隠す帯を表示中か */
    const isAutoHiding = visible && shownNotice?.hideAfterMs !== undefined

    // 表示していない・隠さない帯: 何もしない
    if (!isAutoHiding) return

    /** 一定時間の後に隠すタイマー */
    const timer = setTimeout(() => setVisible(false), shownNotice.hideAfterMs)

    return () => clearTimeout(timer)
  }, [shownNotice, visible])

  return {
    handleNoticeClick: () => setVisible(false),
    handleToggleClick: () => {
      // 隠れている: 今の状況の内容で出し直す
      if (!visible) setShownNotice(notice)

      setVisible(!visible)
    },
    notice: shownNotice,
    visible,
  }
}
