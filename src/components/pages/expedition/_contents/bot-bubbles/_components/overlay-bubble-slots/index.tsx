'use client'

import { createPortal } from 'react-dom'

import { useActorElementsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements'
import { Actor } from '@/types/theater/actor'

import { BubbleSlots } from '@/components/theater/aside/bubble-slots'
import { BubbleSlotsStoreProvider } from '@/components/theater/aside/bubble-slots/_stores/bubble-slots'
import { BubbleSlotEntry } from '@/components/theater/aside/bubble-slots/_stores/bubble-slots/types'

type OverlayBubbleSlotsProps = {
  /** 格納する吹き出し */
  initialBubbles: BubbleSlotEntry[]
  /**
   * 注入先オーバーレイコンテナの id（actor-elements store のキー）
   *
   * - bot 頭上なら `PLAYER_ACTOR_ID`
   */
  overlayId: Actor['id']
}

/**
 * オーバーレイコンテナへ吹き出しのスロットを注入する
 *
 * - オーバーレイコンテナ（floor の 3D 空間外、アンカーの画面上の位置へ追従）へ
 *   `createPortal` で注入する。3D 空間外のため `GeoLayer` セルと重なってもクリックを奪われない
 */
export const OverlayBubbleSlots = (props: OverlayBubbleSlotsProps) => {
  const { initialBubbles, overlayId } = props

  /** 吹き出しの注入先（オーバーレイコンテナ） */
  const overlayContainer = useActorElementsStore(
    (state) => state.elements[overlayId]?.container,
  )

  if (!overlayContainer) return null

  return createPortal(
    <BubbleSlotsStoreProvider initialBubbles={initialBubbles}>
      <BubbleSlots />
    </BubbleSlotsStoreProvider>,
    overlayContainer,
  )
}
