import { useRef } from 'react'

import { usePanelsStore, usePanelsStoreApi } from '../../_stores'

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
  /** 最後に押し始めた時点で最前面のパネルの識別子（クリックの処理後は undefined） */
  const topIdAtPressRef = useRef<PanelProps['id'] | undefined>(undefined)

  /** 最前面のパネルの識別子を返す */
  const getTopId = () => panelsStoreApi.getState().panels.at(-1)?.id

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
    handlePanelClick: () => {
      /** 押し始めた時点で最前面のパネルの識別子 */
      const topIdAtPress = topIdAtPressRef.current
      /** 押している間に他のパネルが最前面へ出たか */
      const isTopChanged =
        topIdAtPress !== undefined && topIdAtPress !== getTopId()

      topIdAtPressRef.current = undefined

      // 他のパネルが最前面へ出た（スライダーのドラッグ中に自動で開いた等）: 覆わない
      if (isTopChanged) return

      panelsStoreApi.getState().raise(id)
    },
    // 押し始めでは最前面へ出さない。位置が動き、離した時にボタンから外れるため
    handlePanelPointerDown: () => {
      topIdAtPressRef.current = getTopId()
    },
    handlePinClick: () => panelsStoreApi.getState().togglePin(id),
    iconButtonRef,
    panelRef,
    pinButtonRef,
  }
}
