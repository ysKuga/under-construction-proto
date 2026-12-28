import { useKeyLayer } from '@/hooks/use-key-layer'

import { usePanelsStore } from '../../_stores/panels'

import {
  PANEL_GAP_PX,
  PANEL_SHIFT_PX,
  PANEL_VIEWPORT_MARGIN_PX,
} from './index.constants'
import { PanelProps, UsePanelReturn } from './index.types'

/**
 * パネルの開閉・重なり順を panels store から読み、操作を store へ渡す
 *
 * - 最前面を左端・一番下に置き、奥ほど右・上へずらす
 * - 開いている間（ピン留め中を除く）、Esc の層を積む
 *   - どのパネルの層でも最前面のパネルを閉じる。最前面へ出した時に層を積み直さずに済む
 *
 * @param props パネルの props
 */
export const usePanel = ({ id }: PanelProps): UsePanelReturn => {
  const areaElement = usePanelsStore((state) => state.areaElement)
  /** 奥からの順番（閉じていれば -1） */
  const order = usePanelsStore((state) =>
    state.panels.findIndex((panel) => panel.id === id),
  )
  /** 手前にあるパネルの数（閉じていれば -1） */
  const frontCount = usePanelsStore((state) =>
    state.panels.toReversed().findIndex((panel) => panel.id === id),
  )
  /** ピン留め中か */
  const pinned = usePanelsStore((state) =>
    state.panels.some((panel) => panel.id === id && panel.pinned),
  )
  const close = usePanelsStore((state) => state.close)
  const closeTopUnpinned = usePanelsStore((state) => state.closeTopUnpinned)
  const raise = usePanelsStore((state) => state.raise)
  const toggle = usePanelsStore((state) => state.toggle)
  const togglePin = usePanelsStore((state) => state.togglePin)

  /** 開いているか */
  const open = order >= 0
  /** 横のずれ(px) */
  const x = frontCount * PANEL_SHIFT_PX
  /** 縦のずれ(px) */
  const y = order * PANEL_SHIFT_PX

  useKeyLayer('Escape', closeTopUnpinned, { enabled: open && !pinned })

  return {
    areaElement,
    handleCloseClick: () => close(id),
    handleIconClick: () => toggle(id),
    handlePanelClick: () => raise(id),
    handlePinClick: () => togglePin(id),
    open,
    panelStyle: {
      marginTop: PANEL_GAP_PX,
      maxHeight: `calc(100% - ${PANEL_GAP_PX + y + PANEL_VIEWPORT_MARGIN_PX}px)`,
      maxWidth: `calc(100% - ${x + PANEL_VIEWPORT_MARGIN_PX}px)`,
      translate: `${x}px ${y}px`,
      zIndex: order,
    },
    pinned,
  }
}
