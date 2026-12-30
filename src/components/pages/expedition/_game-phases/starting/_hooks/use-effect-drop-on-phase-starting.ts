import { useEffect } from 'react'

import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { usePlayDrop } from '../../../_performances/drop'
import { useGamePhaseStoreApi } from '../../../_stores/game-phase'

/**
 * フェーズ `starting` で player を画面の上から落とし、着地の弾みが収まったら `playing` へ進める
 *
 * - `starting` は初期のフェーズのため、表示時（リセット後を含む）に始める
 */
export const useEffectDropOnPhaseStarting = (): void => {
  const gamePhaseStoreApi = useGamePhaseStoreApi()
  const playDrop = usePlayDrop()

  // starting で始まった: 落下を始める
  useEffect(() => {
    const { phase, startPlaying } = gamePhaseStoreApi.getState()

    if (phase !== 'starting') return

    playDrop(PLAYER_ACTOR_ID, { onEnd: startPlaying })
  }, [gamePhaseStoreApi, playDrop])
}
