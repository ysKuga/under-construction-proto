import { useEffect } from 'react'

import { Actor } from '@/types/theater/actor'

import { useActorsStoreApi } from '../_stores/actors'

/**
 * actor の移動中の項目が外れたら知らせる
 *
 * - 項目は actors store の `moving`。外側（expedition の GM 等）が 1 マスの移動の終了で外す
 * - `onMoveEnd` の中で次の移動を始めると項目が付き直す。他の購読側へは、外れた時の\
 *   state が後から届きうる（zustand の購読の通知順）。最新の値は `getState()` で読む
 *
 * @param actorId 対象 actor
 * @param onMoveEnd 項目が外れた時。参照が変わると購読し直すため、呼び出し側で固定する
 */
export const useEffectMoveEnd = (
  actorId: Actor['id'],
  onMoveEnd: () => void,
): void => {
  const actorsStoreApi = useActorsStoreApi()

  useEffect(
    () =>
      // actors store を購読し、対象 actor の移動中の項目が外れたら知らせる
      actorsStoreApi.subscribe(({ moving }, prev) => {
        /** 移動中の項目が外れたか */
        const isMoveEnded = prev.moving[actorId] && !moving[actorId]

        // 移動中の項目が外れた: 知らせる
        if (isMoveEnded) onMoveEnd()
      }),
    [actorId, actorsStoreApi, onMoveEnd],
  )
}
