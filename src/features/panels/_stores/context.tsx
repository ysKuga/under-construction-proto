'use client'

import { PropsWithChildren, useState } from 'react'
import { StoreApi } from 'zustand/vanilla'

import { createStoreContext } from '@/stores/utils/create-store-context'

import { createPanelsStore } from './store'
import { PanelsState } from './types'

const { StoreContext, useStoreApi, useStoreSelector } =
  createStoreContext<PanelsState>('Panels')

/** Panels store 用 Context */
export const PanelsStoreContext = StoreContext

/** Panels store を生成し Context 経由で配布する */
export const PanelsStoreProvider = (props: PropsWithChildren) => {
  const { children } = props

  /** 生成した Panels store */
  const [panelsStore] = useState(createPanelsStore)

  return (
    <PanelsStoreContext.Provider value={panelsStore}>
      {children}
    </PanelsStoreContext.Provider>
  )
}

/** Panels store を selector 購読する */
export const usePanelsStore = <T,>(
  ...args: Parameters<typeof useStoreSelector<T>>
): T => useStoreSelector(...args)

/**
 * 生の store を返す
 *
 * - event listener 等、購読せず通知の時点の値で判定・操作する用途向け
 */
export const usePanelsStoreApi = (): StoreApi<PanelsState> => useStoreApi()
