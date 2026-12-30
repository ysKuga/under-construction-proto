'use client'

import { motion } from 'motion/react'
import { createPortal } from 'react-dom'

import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useActorElementsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements'

import { BOT_SIZE } from '../../../../constants'
import { useGamePhaseStore } from '../../../../_stores/game-phase'

/** 旗の上昇後の位置（bot 上端からの y。px） */
const FLAG_OVERHEAD_Y = -14

/** 旗が bot 位置から頭上へ上昇する時間（秒） */
const FLAG_RISE_DURATION_S = 0.6

/**
 * ゴール到達時、旗を bot の頭上へ表示する
 *
 * - 床上の旗（`GoalMarkerLayer`）が bot に重なるのを避け、到達を旗の上昇で示す（issue #137）
 * - bot 頭上のオーバーレイコンテナ（actor-elements store の `container`）へ `createPortal`
 *   で注入する。コンテナの原点は bot の左上
 * - bot がゴールセルの中心へ着いた時点（フェーズ `cleared`）で表示し、bot の中心から頭上へ上昇する。\
 *   ゴール判定（`clearing`）はセル進入時のため、そこで表示すると bot の移動中に上昇してしまう
 * - リセットで game-phase store が作り直され、`starting` へ戻ると表示しない
 */
export const FlagOverhead = () => {
  /** bot がゴールセルの中心へ着いたか */
  const goalCleared = useGamePhaseStore((state) => state.phase === 'cleared')
  /** 旗の注入先（bot 頭上のオーバーレイコンテナ） */
  const overlayContainer = useActorElementsStore(
    (state) => state.elements[PLAYER_ACTOR_ID]?.container,
  )

  if (!goalCleared || !overlayContainer) return null

  return createPortal(
    <motion.div
      animate={{ y: FLAG_OVERHEAD_Y }}
      initial={{ y: BOT_SIZE / 2 }}
      style={{
        fontSize: 20,
        left: BOT_SIZE / 2,
        position: 'absolute',
        top: 0,
        translateX: '-50%',
        translateY: '-50%',
      }}
      transition={{ duration: FLAG_RISE_DURATION_S, ease: 'easeOut' }}
    >
      🚩
    </motion.div>,
    overlayContainer,
  )
}
