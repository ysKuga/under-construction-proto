import { useActorElementsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useDisclosure } from '@/hooks/use-disclosure'
import { useKeyLayer } from '@/hooks/use-key-layer'

import { useExpeditionEventDispatcher } from '../../../../_events'
import { isPerforming } from '../../../../_lib/is-performing'
import { useGamePhaseStore } from '../../../../_stores/game-phase'
import { useTimelineStore } from '../../../../_stores/timeline'

import { UseNextStageReturn } from './index.types'

/** ボタンの注入先を返す */
const useOverlayContainer = (): Pick<
  UseNextStageReturn,
  'overlayContainer'
> => {
  /** bot がゴールセルの中心へ着いたか */
  const goalCleared = useGamePhaseStore((state) => state.phase === 'cleared')
  /** 演出の最中か（次のステージへ進む時の上昇を含む） */
  const performing = useTimelineStore((state) => isPerforming(state.timeline))
  /** bot に追従するオーバーレイコンテナ */
  const container = useActorElementsStore(
    (state) => state.elements[PLAYER_ACTOR_ID]?.container,
  )

  /** bot をクリックできるか */
  const isBotClickable = goalCleared && !performing

  return { overlayContainer: isBotClickable ? container : undefined }
}

/**
 * 次のステージへ進む確認ダイアログの開閉と、確認後の要求を行う
 *
 * - 次のステージへの遷移は、ゴール後のリセット（`Expedition-reset-to-checkpoint`）で行う。\
 *   受理の判定・別の盤面への変更は listener が担う
 */
export const useNextStage = (): UseNextStageReturn => {
  const { overlayContainer } = useOverlayContainer()
  const { close, isOpen, open } = useDisclosure()
  /** リセット・拒否の通知の event の発行に使う */
  const expeditionEventDispatcher = useExpeditionEventDispatcher()

  /** 確認後の処理 */
  const handleConfirmClick = async () => {
    close()

    /** listener がリセットを受理したか */
    const accepted =
      await expeditionEventDispatcher['Expedition-reset-to-checkpoint'](
        undefined,
      )

    // 拒否された: 拒否を通知する
    if (!accepted) {
      await expeditionEventDispatcher['Expedition-action-rejected'](undefined)
    }
  }

  // useEffect・event の購読のみ（戻り値なし）
  // Esc で、下の層（パネル等）より先にダイアログを閉じる
  useKeyLayer('Escape', close, { enabled: isOpen })

  return {
    closeConfirmation: close,
    handleBotClick: open,
    handleConfirmClick: () => void handleConfirmClick(),
    isConfirming: isOpen,
    overlayContainer,
  }
}
