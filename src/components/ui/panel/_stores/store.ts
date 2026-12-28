import { createStore } from 'zustand/vanilla'

import { PanelsState, PanelsStore } from './types'

/** 開いているパネルの並びの store を生成する */
export const createPanelsStore = (): PanelsStore =>
  createStore<PanelsState>((set, get) => ({
    areaElement: null,
    close: (id) => {
      set((state) => ({
        panels: state.panels.filter((panel) => panel.id !== id),
      }))
    },
    closeTopUnpinned: () => {
      /** ピン留めしていない中で最前面のパネル */
      const top = get()
        .panels.filter(({ pinned }) => !pinned)
        .at(-1)

      if (top) get().close(top.id)
    },
    closeUnpinned: () => {
      set((state) => ({ panels: state.panels.filter(({ pinned }) => pinned) }))
    },
    panels: [],
    raise: (id) => {
      const { panels } = get()
      /** 対象のパネル（閉じていれば undefined） */
      const target = panels.find((panel) => panel.id === id)

      if (!target) return

      set({ panels: [...panels.filter((panel) => panel !== target), target] })
    },
    setAreaElement: (areaElement) => set({ areaElement }),
    show: (id) => {
      const { panels, raise } = get()
      /** 開いているか */
      const isOpen = panels.some((panel) => panel.id === id)

      // 開いている: ピン留めを保ったまま最前面へ出す
      if (isOpen) {
        raise(id)

        return
      }

      set({ panels: [...panels, { id, pinned: false }] })
    },
    toggle: (id) => {
      const { close, panels, show } = get()
      /** 最前面のパネルか */
      const isTop = panels.at(-1)?.id === id

      // 最前面: 閉じる
      if (isTop) {
        close(id)

        return
      }

      show(id)
    },
    togglePin: (id) => {
      set((state) => ({
        panels: state.panels.map((panel) =>
          panel.id === id ? { ...panel, pinned: !panel.pinned } : panel,
        ),
      }))
    },
  }))
