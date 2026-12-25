import { ForwardedRef } from 'react'

import { useCloseOnEscape } from './_hooks/use-close-on-escape'
import { useEffectSyncPopoverOpen } from './_hooks/use-effect-sync-popover-open'
import { useImperativeChoicePanel } from './_hooks/use-imperative-choice-panel'
import { useOpenAtInputStartRef } from './_hooks/use-open-at-input-start-ref'
import { usePanelOpen } from './_hooks/use-panel-open'
import {
  ChoicePanelHandle,
  ChoicePanelProps,
  UseChoicePanelReturn,
} from './index.types'

/**
 * 選択肢パネルの開閉・揺れをまとめる
 *
 * @param props パネルの props
 * @param ref 呼び出し元の ref（揺れ・開閉の命令を公開する）
 */
export const useChoicePanel = (
  props: ChoicePanelProps,
  ref: ForwardedRef<ChoicePanelHandle>,
): UseChoicePanelReturn => {
  const panelOpen = usePanelOpen(props)
  /** 操作を始めた時点でパネルが開いていたか */
  const openAtInputStartRef = useOpenAtInputStartRef(panelOpen.open)

  useEffectSyncPopoverOpen(panelOpen.popoverRef, panelOpen.open)
  useCloseOnEscape(panelOpen.popoverRef, panelOpen.close, panelOpen.pinned)
  useImperativeChoicePanel(ref, panelOpen, openAtInputStartRef)

  return panelOpen
}
