import { match } from 'ts-pattern'

import { useRescueSituation } from '../../../../../../_hooks/use-rescue-situation'
import { useGamePhaseStore } from '../../../../../../_stores/game-phase'

import { useNoticeVisible } from './_hooks/use-notice-visible'
import { NOTICES } from './index.constants'
import { UseSituationNoticeReturn } from './index.types'

/** 今の状況の帯の内容を返す */
const useNotice = (): Pick<UseSituationNoticeReturn, 'notice'> => {
  /** ゲームのフェーズ */
  const phase = useGamePhaseStore((state) => state.phase)
  const { isRescuable } = useRescueSituation()

  /** 今の状況の帯の内容 */
  const notice = match(phase)
    // 開始の演出中: まだ知らせない
    .with('starting', () => undefined)
    // ゴールセルの中心へ着くまで（`clearing`）は、目的のままにする
    .with('playing', 'clearing', () =>
      isRescuable ? NOTICES.energyOut : NOTICES.purpose,
    )
    // ゴールセルの中心へ着いた: ゴールの演出と同時に知らせる
    .with('cleared', () => NOTICES.goal)
    .exhaustive()

  return { notice }
}

/** 状況に合った帯の内容と、表示の切替をまとめる */
export const useSituationNotice = (): UseSituationNoticeReturn => {
  const { notice } = useNotice()
  const noticeVisible = useNoticeVisible(notice)

  return { ...noticeVisible, notice }
}
