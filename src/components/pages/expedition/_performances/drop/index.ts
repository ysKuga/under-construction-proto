import { useEffect } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { usePlayPerformance } from '../_hooks/use-play-performance'

import { createDropPerformance } from './_lib/create-drop-performance'

/** ステージの表示時（リセット後を含む）に、player を画面の上から落とす */
export const useEffectDropOnMount = (): void => {
  const hexStageHandleRef = useHexStageHandleRef()
  const playPerformance = usePlayPerformance()

  // 表示した時に落下を始める
  useEffect(() => {
    playPerformance(
      PLAYER_ACTOR_ID,
      createDropPerformance((isTopOpen) =>
        hexStageHandleRef.current?.setTopOpen(isTopOpen),
      ),
    )
  }, [hexStageHandleRef, playPerformance])
}
