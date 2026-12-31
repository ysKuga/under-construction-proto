import { useRef } from 'react'

import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

import { useReset } from '../../../../../_contexts/reset'
import { useExpeditionEventListener } from '../../../../../_events'
import { useCanReset } from '../../../../../_hooks/use-can-reset'
import { usePlayRise } from '../../../../../_performances/rise'
import { useMoveHistoryStoreApi } from '../../../../../_stores/move-history'

/**
 * チェックポイント（開始位置）へのリセットを受け付け、盤面ごと初期状態へ戻す
 *
 * - リセットできる時（`useCanReset`）以外は `preventDefault()` で拒否する
 *   - 受け付けた後、初期化が済むまでの再度の要求も拒否する
 * - 受け付けたら player を画面の上へ上昇させ、終わったら `useReset` で配下を丸ごと再マウントする（issue #315）\
 *   位置・EN・アイテム・霧等の全 store が初期状態へ戻る。seed は保持されるため盤面は同じ配置
 * - 受け付けたリセットは手数の履歴へ記録する（履歴は再マウント対象の外のため残る）
 */
export const useResetToCheckpointEventListener = (): void => {
  const canReset = useCanReset()
  const moveHistoryStoreApi = useMoveHistoryStoreApi()
  const playRise = usePlayRise()
  const reset = useReset()
  /** リセットを受け付けたか（再マウントで元へ戻る） */
  const isResettingRef = useRef(false)

  useExpeditionEventListener('Expedition-reset-to-checkpoint', (event) => {
    /** リセットできる時で、まだ受け付けていないか */
    const isAcceptable = canReset() && !isResettingRef.current

    // リセットできない、または受け付け済み: リセットを拒否する
    if (!isAcceptable) {
      event.preventDefault()

      return
    }

    isResettingRef.current = true
    moveHistoryStoreApi.getState().record({ kind: 'reset' })
    playRise(PLAYER_ACTOR_ID, { onEnd: reset })
  })
}
