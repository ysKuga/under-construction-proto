import { useCallback } from 'react'

import { useDisclosure } from '@/hooks/use-disclosure'

import { useExpeditionEventDispatcher } from '../../../_events'
import { useCanReset } from '../../../_hooks/use-can-reset'
import { UseResetChoiceReturn } from '../index.types'

/** `useConfirmReset` の引数 */
type UseConfirmResetOptions = {
  /** リセットしか救助の手段がないか */
  isEmergency: boolean
}

/** `useConfirmReset` の戻り値 */
type UseConfirmResetReturn = {
  /** 「リセット」の選択時。要れば確認ダイアログを開き、要らなければリセットを要求する */
  handleSelect: () => void
} & UseResetChoiceReturn

/**
 * 確認ダイアログの開閉と、リセットの要求を行う
 *
 * - 緊急時: 確認せずに要求する
 * - それ以外: 確認ダイアログを開き、確認後に要求する
 *   - リセットできない時（移動中等）は、ダイアログを開かずに拒否を通知する（`Expedition-action-rejected`）
 *
 * @param options 緊急時か
 */
export const useConfirmReset = ({
  isEmergency,
}: UseConfirmResetOptions): UseConfirmResetReturn => {
  /** 今リセットできるかを調べる関数 */
  const canReset = useCanReset()
  const { close, isOpen, open } = useDisclosure()
  /** リセット・拒否の通知の event の発行に使う */
  const expeditionEventDispatcher = useExpeditionEventDispatcher()

  /** リセットを要求し、拒否されたら通知する */
  const requestReset = useCallback(async () => {
    /** listener がリセットを受理したか */
    const accepted =
      await expeditionEventDispatcher['Expedition-reset-to-checkpoint'](
        undefined,
      )

    // 拒否された: 拒否を通知する
    if (!accepted) {
      await expeditionEventDispatcher['Expedition-action-rejected'](undefined)
    }
  }, [expeditionEventDispatcher])

  /** 選択時の処理 */
  const handleSelect = useCallback(() => {
    /** 確認ダイアログを開くか */
    const needsConfirmation = !isEmergency && canReset()

    // 緊急時でなく、リセットできる: 確認する
    if (needsConfirmation) {
      open()

      return
    }

    // 緊急時、またはリセットできない: そのまま要求する（できない時は listener が拒否する）
    void requestReset()
  }, [canReset, isEmergency, open, requestReset])

  /** 確認後の処理 */
  const handleConfirmClick = useCallback(() => {
    close()
    void requestReset()
  }, [close, requestReset])

  return {
    closeConfirmation: close,
    handleConfirmClick,
    handleSelect,
    isConfirming: isOpen,
  }
}
