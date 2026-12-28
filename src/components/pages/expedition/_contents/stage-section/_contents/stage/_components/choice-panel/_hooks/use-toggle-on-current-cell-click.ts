import { useCallback, useEffect, useRef } from 'react'

import { usePanelsStoreApi } from '@/components/ui/panel'

import { useExpeditionEventListener } from '../../../../../../../_events'
import { CHOICE_PANEL_ID } from '../index.constants'

/**
 * bot のいるマスのクリック（`Expedition-current-cell-click`）で選択肢パネルを開閉する
 *
 * - 操作（ポインター・キー）を始めた時点の開閉で切り替える
 *   - マスは `PanelArea` の外側のため、event が届く前にパネルが閉じる
 *   - 届いた時点の開閉で切り替えると、閉じた直後に開き直してしまう
 */
export const useToggleOnCurrentCellClick = (): void => {
  const panelsStoreApi = usePanelsStoreApi()
  /** 操作を始めた時点でパネルが開いていたか */
  const openAtInputStartRef = useRef(false)

  useEffect(() => {
    // 操作の開始時点の開閉を記録する
    /** 現在の開閉を記録する */
    const record = () => {
      openAtInputStartRef.current = panelsStoreApi
        .getState()
        .panels.some(({ id }) => id === CHOICE_PANEL_ID)
    }

    document.addEventListener('pointerdown', record, { capture: true })
    document.addEventListener('keydown', record, { capture: true })

    return () => {
      document.removeEventListener('pointerdown', record, { capture: true })
      document.removeEventListener('keydown', record, { capture: true })
    }
  }, [panelsStoreApi])

  /** パネルを開閉する */
  const toggle = useCallback(() => {
    const { close, show } = panelsStoreApi.getState()

    // 操作の開始時に開いていた: 閉じる（ピン留め中も閉じる）
    if (openAtInputStartRef.current) {
      close(CHOICE_PANEL_ID)

      return
    }

    show(CHOICE_PANEL_ID)
  }, [panelsStoreApi])

  useExpeditionEventListener('Expedition-current-cell-click', toggle)
}
