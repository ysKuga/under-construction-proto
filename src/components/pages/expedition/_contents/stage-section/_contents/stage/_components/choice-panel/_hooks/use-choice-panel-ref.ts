import { useCallback, useRef } from 'react'

import { ChoicePanelHandle } from '../../../../../../../_components/choice-panel/index.types'
import { useExpeditionEventListener } from '../../../../../../../_events'
import { UseChoicePanelContentReturn } from '../index.types'

/**
 * 選択肢パネルの ref。event に応じてパネルへ命令する
 *
 * - 操作の拒否（`Expedition-action-rejected`）: 揺らす。吹き出し等の他の購読と並ぶため `allowMultiple` で購読する
 * - 現在マスのクリック（`Expedition-current-cell-click`）: 開閉する
 */
export const useChoicePanelRef =
  (): UseChoicePanelContentReturn['choicePanelRef'] => {
    /** 選択肢パネルの imperative API */
    const choicePanelRef = useRef<ChoicePanelHandle>(null)

    /** パネルを揺らす */
    const shake = useCallback(() => {
      choicePanelRef.current?.shake()
    }, [])
    /** パネルを開閉する */
    const toggle = useCallback(() => {
      choicePanelRef.current?.toggle()
    }, [])

    // 操作の拒否: 閉じている間の揺れは見えないため条件を設けない
    useExpeditionEventListener('Expedition-action-rejected', shake, {
      allowMultiple: true,
    })

    // 現在マスのクリック: パネルを開閉する
    useExpeditionEventListener('Expedition-current-cell-click', toggle)

    return choicePanelRef
  }
