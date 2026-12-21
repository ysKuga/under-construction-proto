'use client'

import { PropsWithChildren, useState } from 'react'

import {
  createGameClockStore,
  useEffectRunGameClock,
} from '@/features/action-timeline'
import {
  GameClockState,
  GameClockStore,
} from '@/features/action-timeline/types'
import { createStoreContext } from '@/stores/utils/create-store-context'

const { StoreContext, useStoreApi, useStoreSelector } =
  createStoreContext<GameClockState>('GameClock')

/** GameClock store 用 Context */
export const GameClockStoreContext = StoreContext

/**
 * ゲーム内の時計の store を生成し、毎フレーム進めて Context 経由で配布する
 *
 * - 時計は `src/features/action-timeline` のもの
 */
export const GameClockStoreProvider = (props: PropsWithChildren) => {
  const { children } = props

  const [gameClockStore] = useState(createGameClockStore)
  useEffectRunGameClock(gameClockStore)

  return (
    <GameClockStoreContext.Provider value={gameClockStore}>
      {children}
    </GameClockStoreContext.Provider>
  )
}

/** GameClock store を selector 購読する */
export const useGameClockStore = <T,>(
  ...args: Parameters<typeof useStoreSelector<T>>
): T => useStoreSelector(...args)

/**
 * 生の store を返す
 *
 * - event listener 等、購読せず通知の時点の値で判定・操作する用途向け
 */
export const useGameClockStoreApi = (): GameClockStore => useStoreApi()
