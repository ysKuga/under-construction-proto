'use client'

import { PropsWithChildren, useState } from 'react'
import { StoreApi } from 'zustand/vanilla'

import { createStoreContext } from '@/stores/utils/create-store-context'

import { createActorElementsStore } from './store'
import { ActorElementsState } from './types'

const { StoreContext, useStoreApi, useStoreSelector } =
  createStoreContext<ActorElementsState>('ActorElements')

/** ActorElements store を生成し Context 経由で配布する */
export const ActorElementsStoreProvider = (props: PropsWithChildren) => {
  const { children } = props

  const [actorElementsStore] = useState(createActorElementsStore)

  return (
    <StoreContext.Provider value={actorElementsStore}>
      {children}
    </StoreContext.Provider>
  )
}

/** ActorElements store を selector 購読する */
export const useActorElementsStore = <T,>(
  ...args: Parameters<typeof useStoreSelector<T>>
): T => useStoreSelector(...args)

/**
 * 生の store を返す
 *
 * - 毎フレームの位置の実測等、selector を経由せず `getState()` を直接読む用途向け
 */
export const useActorElementsStoreApi = (): StoreApi<ActorElementsState> =>
  useStoreApi()
