'use client'

import { PropsWithChildren, useState } from 'react'

import {
  createTimelineStore,
  useEffectRunTimeline,
} from '@/features/action-timeline'
import {
  TimelineStore,
  TimelineStoreState,
} from '@/features/action-timeline/types'
import { createStoreContext } from '@/stores/utils/create-store-context'

import { useGameClockStoreApi } from '../game-clock'

const { StoreContext, useStoreApi, useStoreSelector } =
  createStoreContext<TimelineStoreState>('Timeline')

/** Timeline store 用 Context */
export const TimelineStoreContext = StoreContext

/**
 * 企図のタイムラインの store を生成し、ゲーム内の時計で進めて Context 経由で配布する
 *
 * - タイムラインは `src/features/action-timeline` のもの
 * - `GameClockStoreProvider` の内側に置く（時計の時刻で進めるため）
 */
export const TimelineStoreProvider = (props: PropsWithChildren) => {
  const { children } = props

  const [timelineStore] = useState(createTimelineStore)
  const gameClockStoreApi = useGameClockStoreApi()
  useEffectRunTimeline(timelineStore, gameClockStoreApi)

  return (
    <TimelineStoreContext.Provider value={timelineStore}>
      {children}
    </TimelineStoreContext.Provider>
  )
}

/** Timeline store を selector 購読する */
export const useTimelineStore = <T,>(
  ...args: Parameters<typeof useStoreSelector<T>>
): T => useStoreSelector(...args)

/**
 * 生の store を返す
 *
 * - event listener 等、購読せず通知の時点の値で判定・操作する用途向け
 */
export const useTimelineStoreApi = (): TimelineStore => useStoreApi()
