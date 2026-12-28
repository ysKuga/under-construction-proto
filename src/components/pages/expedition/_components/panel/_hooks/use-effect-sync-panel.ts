import { useEffect } from 'react'

import { pushKeyLayer } from '@/hooks/use-key-layer'

import { usePanelsStoreApi } from '../../../_stores/panels'
import { OpenPanel } from '../../../_stores/panels/types'
import {
  PANEL_GAP_PX,
  PANEL_SHIFT_PX,
  PANEL_VIEWPORT_MARGIN_PX,
} from '../index.constants'
import { PanelProps, UsePanelReturn } from '../index.types'

/**
 * 開閉・重なり順・ピン留めを、再レンダリングせず DOM へ直接反映する
 *
 * - 最前面を左端・一番下に置き、奥ほど右・上へずらす
 * - 開いている間（ピン留め中を除く）、Esc の層を積む
 *   - どのパネルの層でも最前面のパネルを閉じる。最前面へ出した時に層を積み直さずに済む
 *
 * @param props パネルの props
 * @param elements 反映先の要素と、それらを入れる要素
 */
export const useEffectSyncPanel = (
  { id }: PanelProps,
  elements: Pick<
    UsePanelReturn,
    'areaElement' | 'iconButtonRef' | 'panelRef' | 'pinButtonRef'
  >,
): void => {
  const { areaElement, iconButtonRef, panelRef, pinButtonRef } = elements
  const panelsStoreApi = usePanelsStoreApi()

  useEffect(() => {
    // 開いているパネルの並びを DOM へ反映する（表示先が決まるまで要素は無い）
    /** 呼び出しボタン */
    const iconButton = iconButtonRef.current
    /** パネル */
    const panel = panelRef.current
    /** ピン留めボタン */
    const pinButton = pinButtonRef.current

    if (!iconButton || !panel || !pinButton) return

    /** 積んだ Esc の層を外す関数（積んでいない間は undefined） */
    let removeLayer: (() => void) | undefined

    /** 並びを反映する */
    const reflect = (panels: OpenPanel[]) => {
      /** 奥からの順番（閉じていれば -1） */
      const order = panels.findIndex((openPanel) => openPanel.id === id)
      /** 開いているか */
      const open = order >= 0
      /** ピン留め中か */
      const pinned = open && panels[order].pinned

      panel.hidden = !open
      iconButton.setAttribute('aria-expanded', String(open))
      pinButton.setAttribute('aria-pressed', String(pinned))

      if (open) {
        /** 横のずれ(px)。手前にあるパネルの数だけ右へ */
        const x = (panels.length - 1 - order) * PANEL_SHIFT_PX
        /** 縦のずれ(px) */
        const y = order * PANEL_SHIFT_PX

        panel.style.maxHeight = `calc(100% - ${PANEL_GAP_PX + y + PANEL_VIEWPORT_MARGIN_PX}px)`
        // 右の上限: ステージの段の右端と、画面の右端からの間隔の狭い方（段が無ければ後者）
        panel.style.right = `calc(max(${PANEL_VIEWPORT_MARGIN_PX}px, anchor(--expedition-stage-section right, 0px)) + ${x}px)`
        panel.style.translate = `${x}px ${y}px`
        panel.style.zIndex = String(order)
      }

      /** Esc で閉じる対象か */
      const closableByEscape = open && !pinned

      // Esc で閉じない: 層を外す
      if (!closableByEscape) {
        removeLayer?.()
        removeLayer = undefined

        return
      }

      removeLayer ??= pushKeyLayer('Escape', () =>
        panelsStoreApi.getState().closeTopUnpinned(),
      )
    }

    reflect(panelsStoreApi.getState().panels)

    /** 購読を解除する */
    const unsubscribe = panelsStoreApi.subscribe((state, prevState) => {
      if (state.panels !== prevState.panels) reflect(state.panels)
    })

    return () => {
      unsubscribe()
      removeLayer?.()
    }
  }, [areaElement, iconButtonRef, id, panelRef, panelsStoreApi, pinButtonRef])
}
