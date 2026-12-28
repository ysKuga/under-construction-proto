import { useChoices } from './_hooks/use-choices'
import { useEffectOpenOnChoicesChange } from './_hooks/use-effect-open-on-choices-change'
import { useShakeOnActionRejected } from './_hooks/use-shake-on-action-rejected'
import { useToggleOnCurrentCellClick } from './_hooks/use-toggle-on-current-cell-click'
import { UseChoicePanelContentReturn } from './index.types'

/** 登録済みの選択肢と、パネルの開閉・揺れを配線する */
export const useChoicePanelContent = (): UseChoicePanelContentReturn => {
  /** パネルへ並べる選択肢 */
  const choices = useChoices()
  const { contentRef } = useShakeOnActionRejected()

  useEffectOpenOnChoicesChange(choices)
  useToggleOnCurrentCellClick()

  return { choices, contentRef }
}
