import { useMemo } from 'react'

import { useKeyLayer } from '@/hooks/use-key-layer'

import { useRescueSituation } from '../../_hooks/use-rescue-situation'
import { useChoiceSelectEventListener } from '../_hooks/use-choice-select-event-listener'
import { useEffectRegisterChoice } from '../_hooks/use-effect-register-choice'

import { useConfirmReset } from './_hooks/use-confirm-reset'
import { UseResetChoiceReturn } from './index.types'

/** 緊急時（リセットしか救助の手段がない時）かを返す */
const useEmergency = () => {
  const { isRescuable, rescueItemKind } = useRescueSituation()

  return {
    /** 救助が要り、使える手持ちがないか */
    isEmergency: isRescuable && !rescueItemKind,
  }
}

/**
 * 「リセット」の選択肢を常に登録し、選択時にリセットを要求する
 *
 * - 緊急時は、パネルが自動で開くよう常駐として扱わない
 */
export const useResetChoice = (): UseResetChoiceReturn => {
  const { isEmergency } = useEmergency()
  const { closeConfirmation, handleConfirmClick, handleSelect, isConfirming } =
    useConfirmReset({ isEmergency })
  /** 登録する選択肢 */
  const choice = useMemo(
    () => ({
      id: 'reset',
      label: 'リセット',
      order: 90,
      resident: !isEmergency,
    }),
    [isEmergency],
  )

  // useEffect・event の購読のみ（戻り値なし）
  useEffectRegisterChoice(choice)
  useChoiceSelectEventListener('reset', handleSelect)
  // Esc で、下の層（パネル・経路の提示）より先にダイアログを閉じる
  useKeyLayer('Escape', closeConfirmation, { enabled: isConfirming })

  return { closeConfirmation, handleConfirmClick, isConfirming }
}
