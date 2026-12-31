import { useState } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { useKeyLayer } from '@/hooks/use-key-layer'

import { useExpeditionEventListener } from '../../../../../../_events'
import { usePlayerActivityStore } from '../../../../../../_stores/player-activity'
import { useTimelineStore } from '../../../../../../_stores/timeline'

import { useEffectResetCameraPan } from './_hooks/use-effect-reset-camera-pan'
import { UseLookAroundReturn } from './index.types'

/** bot が動いている（移動・演出・補給等の最中）かを返す */
const useBotActing = (): Pick<UseLookAroundReturn, 'isBotActing'> => {
  /** 企図（移動・演出・EN 切れ）が進行中か */
  const hasActiveIntent = useTimelineStore(
    (state) => state.timeline.active.length > 0,
  )
  /** 移動中・補給中か */
  const isBusy = usePlayerActivityStore((state) => state.activity !== 'idle')

  return { isBotActing: hasActiveIntent || isBusy }
}

/**
 * 見回しの開始・終了と、視点の移動をまとめる
 *
 * - 終了すると視点を bot へ戻す
 * - 双眼鏡の再クリック・Esc のほか、bot の持ち上げ・動き始めでも終了する
 *   （吹き出し・演出は、bot が表示領域の中心にいる前提のため）
 */
export const useLookAround = (): UseLookAroundReturn => {
  const hexStageHandleRef = useHexStageHandleRef()
  const { isBotActing } = useBotActing()
  /** 見回し中か */
  const [isLooking, setIsLooking] = useState(false)

  /** 見回し中に bot が動き始めたか */
  const isInterrupted = isBotActing && isLooking

  // bot が動き始めた: 見回しを終える（描画中に state を揃え、矢印を出したままの描画を挟まない）
  if (isInterrupted) setIsLooking(false)

  /** 見回しを終える */
  const endLooking = () => setIsLooking(false)

  // useEffect・event の購読のみ（戻り値なし）
  useEffectResetCameraPan(isLooking)
  useKeyLayer('Escape', endLooking, { enabled: isLooking })
  useExpeditionEventListener('Expedition-bot-lifted', endLooking)

  return {
    handleToggleClick: () => setIsLooking(!isLooking),
    isBotActing,
    isLooking,
    panCamera: (ratio) => hexStageHandleRef.current?.panCamera(ratio),
  }
}
