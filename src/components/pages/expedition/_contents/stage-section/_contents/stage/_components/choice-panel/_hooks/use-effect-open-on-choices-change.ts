import { useEffect, useRef } from 'react'

import { usePanelsStoreApi } from '@/components/ui/panel'

import { CHOICE_PANEL_ID } from '../index.constants'
import { UseChoicePanelContentReturn } from '../index.types'

/**
 * 選択肢が現れた・入れ替わったら選択肢パネルを最前面へ開き、無くなったら閉じる
 *
 * - 数の増減だけでは開き直さない（前回と同じ id の選択肢が残っている間）
 * - ピン留め中は、選択肢が無くなっても閉じない
 * - 常駐の選択肢は無いものとして扱う。常駐だけが変わっても、手で開いたパネルを閉じない
 *
 * @param choices パネルへ並べる選択肢
 */
export const useEffectOpenOnChoicesChange = (
  choices: UseChoicePanelContentReturn['choices'],
): void => {
  const panelsStoreApi = usePanelsStoreApi()
  /** 前回の選択肢（常駐を除く）の id */
  const prevIdsRef = useRef<string[]>([])

  useEffect(() => {
    // 選択肢の変化に合わせてパネルを開閉する
    const { close, panels, show } = panelsStoreApi.getState()
    /** 前回の選択肢（常駐を除く）の id */
    const prevIds = prevIdsRef.current
    /** 選択肢（常駐を除く）の id */
    const ids = choices.filter(({ resident }) => !resident).map(({ id }) => id)

    prevIdsRef.current = ids

    /** 前回から選択肢が無いままか（常駐のみの変化か） */
    const isStillEmpty = ids.length === 0 && prevIds.length === 0
    /** 選択肢が無くなったか */
    const isEmptied = ids.length === 0 && prevIds.length > 0
    /** 前回と同じ id の選択肢が残っているか（数の増減のみか） */
    const hasKeptChoice = ids.some((id) => prevIds.includes(id))
    /** ピン留め中か */
    const pinned = panels.some(
      (panel) => panel.id === CHOICE_PANEL_ID && panel.pinned,
    )

    // 選択肢が無いまま: 何もしない
    if (isStillEmpty) return

    // 選択肢が無くなった: 閉じる（ピン留め中は閉じない）
    if (isEmptied) {
      if (!pinned) close(CHOICE_PANEL_ID)

      return
    }

    // 現れた・入れ替わった: 最前面へ開く
    if (!hasKeptChoice) show(CHOICE_PANEL_ID)
  }, [choices, panelsStoreApi])
}
