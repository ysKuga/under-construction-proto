import { useCallback, useRef } from 'react'

import { GameClockStore, TimelineStore } from '../../../types'
import { PREVIEW_PHASES } from '../index.constants'
import { UseTimelineStorePreviewReturn } from '../index.types'

/**
 * 連番の識別子で企図を時計の現在時刻から始める関数を返す
 *
 * @param gameClockStore 時刻を読む時計
 * @param timelineStore 企図を足すタイムライン
 */
export const useAddIntent = (
  gameClockStore: GameClockStore,
  timelineStore: TimelineStore,
): Pick<UseTimelineStorePreviewReturn, 'addIntent'> => {
  /** 追加した企図の数（企図の識別子に使う） */
  const countRef = useRef(0)

  /** 企図を時計の現在時刻から始める */
  const addIntent = useCallback(() => {
    countRef.current += 1

    /** 追加する企図の識別子 */
    const id = `intent-${countRef.current}`

    timelineStore
      .getState()
      .add(
        { actorId: id, id, phases: PREVIEW_PHASES },
        gameClockStore.getState().now,
      )
  }, [gameClockStore, timelineStore])

  return { addIntent }
}
