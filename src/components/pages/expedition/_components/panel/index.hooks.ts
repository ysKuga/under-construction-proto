import { useRef } from 'react'

import { usePanelsStore, usePanelsStoreApi } from '../../_stores/panels'

import { useEffectSyncPanel } from './_hooks/use-effect-sync-panel'
import { PanelProps, UsePanelReturn } from './index.types'

/**
 * パネルの要素と操作を panels store へつなぐ
 *
 * - 開閉・重なり順・ピン留めは購読せず、`useEffectSyncPanel` が DOM へ直接反映する
 *
 * @param props パネルの props
 */
export const usePanel = (props: PanelProps): UsePanelReturn => {
  const { id } = props
  const areaElement = usePanelsStore((state) => state.areaElement)
  const panelsStoreApi = usePanelsStoreApi()
  /** 呼び出しボタン */
  const iconButtonRef = useRef<HTMLButtonElement>(null)
  /** パネル */
  const panelRef = useRef<HTMLElement>(null)
  /** ピン留めボタン */
  const pinButtonRef = useRef<HTMLButtonElement>(null)

  useEffectSyncPanel(props, {
    areaElement,
    iconButtonRef,
    panelRef,
    pinButtonRef,
  })

  return {
    areaElement,
    handleCloseClick: () => panelsStoreApi.getState().close(id),
    handleIconClick: () => panelsStoreApi.getState().toggle(id),
    handlePanelClick: () => panelsStoreApi.getState().raise(id),
    handlePinClick: () => panelsStoreApi.getState().togglePin(id),
    iconButtonRef,
    panelRef,
    pinButtonRef,
  }
}
