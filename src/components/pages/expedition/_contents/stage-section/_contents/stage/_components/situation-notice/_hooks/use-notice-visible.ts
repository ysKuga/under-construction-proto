import { useEffect, useState } from 'react'

import { Notice, UseSituationNoticeReturn } from '../index.types'

/**
 * 帯の表示の状態を持つ
 *
 * - 内容（状況）が変わるたびに出す
 * - `hideAfterMs` があれば、出してからその時間で隠す
 *
 * @param notice 今の状況の帯の内容
 */
export const useNoticeVisible = (
  notice: Notice | undefined,
): Pick<
  UseSituationNoticeReturn,
  'handleNoticeClick' | 'handleToggleClick' | 'visible'
> => {
  /** 帯を表示するか */
  const [visible, setVisible] = useState(false)
  /** 最後に出した内容 */
  const [shownNotice, setShownNotice] = useState<Notice>()

  /** 出していない内容へ変わったか */
  const isNoticeChanged = notice !== shownNotice

  // 状況が変わった: 帯を出す（描画中に state を揃え、前の表示の状態での描画を挟まない）
  if (isNoticeChanged) {
    setShownNotice(notice)
    setVisible(true)
  }

  // 時間で隠す帯を、出してから一定時間で隠す
  useEffect(() => {
    /** 時間で隠す帯を表示中か */
    const isAutoHiding = visible && notice?.hideAfterMs !== undefined

    // 表示していない・隠さない帯: 何もしない
    if (!isAutoHiding) return

    /** 一定時間の後に隠すタイマー */
    const timer = setTimeout(() => setVisible(false), notice.hideAfterMs)

    return () => clearTimeout(timer)
  }, [notice, visible])

  return {
    handleNoticeClick: () => setVisible(false),
    handleToggleClick: () => setVisible(!visible),
    visible,
  }
}
