import { useEffect, useRef } from 'react'

import {
  useEnergyEventDispatcher,
  useEnergyStoreApi,
} from '@/components/pages/expedition/_stores/energy'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useActorsStoreApi } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'

import { useExpeditionEventListener } from '../../../../../_events'
import { countEnergySpotCharge } from '../../../../../_lib/count-energy-spot-charge'
import { useGameClockStoreApi } from '../../../../../_stores/game-clock'
import { useItemStoreApi } from '../../../../../_stores/items'
import { useMoveHistoryStoreApi } from '../../../../../_stores/move-history'
import { usePlayerActivityStoreApi } from '../../../../../_stores/player-activity'
import { useWaypointFlowStoreApi } from '../../../../../_stores/waypoint-flow'
import { ENERGY_SPOT_CHARGE_INTERVAL_MS } from '../../../../../constants'

/**
 * player の現在セルの EN スポットの使用を受け付け、時間経過とともに EN を補給する
 *
 * - 停止中かつ補給できる（EN が上限未満・スポットの残量あり）場合のみ受理する。\
 *   それ以外は `preventDefault()` で拒否する
 * - 補給回数（`countEnergySpotCharge`）を先に決め、ゲーム内の時計の時刻で
 *   `ENERGY_SPOT_CHARGE_INTERVAL_MS` ごとにスポットを 1 回分消費し補給する。中断はしない（issue #297）
 * - 補給中は行為 store を `charging` にし、完了で `idle` へ戻す
 * - 受理した使用は手数の履歴へ記録する
 * - 時計の進行速度（停止・加速等）に合わせて補給も止まる・速まる
 */
export const useEnergySpotUseEventListener = (): void => {
  const actorsStoreApi = useActorsStoreApi()
  const energy = useEnergyStoreApi()
  const energyDispatch = useEnergyEventDispatcher()
  const gameClockStoreApi = useGameClockStoreApi()
  const itemStoreApi = useItemStoreApi()
  const moveHistoryStoreApi = useMoveHistoryStoreApi()
  const playerActivityStoreApi = usePlayerActivityStoreApi()
  const waypointFlowStoreApi = useWaypointFlowStoreApi()
  /** 補給の時計の購読の解除 */
  const unsubscribeChargeRef = useRef<() => void>(undefined)

  // unmount（リセットによる再マウント含む）: 補給の時間経過を止める
  useEffect(() => () => unsubscribeChargeRef.current?.(), [])

  useExpeditionEventListener('Expedition-use-energy-spot', (event) => {
    const cell = actorsStoreApi.getState().actors[PLAYER_ACTOR_ID]
    const spot = cell && itemStoreApi.getState().getItemAtCell(cell)
    /** 補給回数 */
    const count = countEnergySpotCharge(
      spot,
      energy.getState().getEnergyInfo(PLAYER_ACTOR_ID),
    )

    /** 停止中かつ補給できるか */
    const isAcceptable =
      spot !== undefined &&
      count > 0 &&
      playerActivityStoreApi.getState().activity === 'idle'

    // 移動中・補給中、または補給できない: 使用を拒否する
    if (!isAcceptable) {
      event.preventDefault()

      return
    }

    // 補給中は経路の提示・実行を受け付けないため、提示中の目標・中継点を消す
    waypointFlowStoreApi.getState().clear()
    playerActivityStoreApi.getState().setActivity('charging')
    moveHistoryStoreApi.getState().record({ kind: 'use-energy-spot' })

    /** 補給を始めた時刻（ゲーム内の ms） */
    const startedAt = gameClockStoreApi.getState().now
    /** 補給済みの回数 */
    let charged = 0

    // 時計が進むたび、時刻に達した回数分を補給し、全回数を終えたら停止中へ戻す
    unsubscribeChargeRef.current = gameClockStoreApi.subscribe(({ now }) => {
      /** 今の時刻までに終えているべき補給の回数 */
      const due = Math.min(
        count,
        Math.floor((now - startedAt) / ENERGY_SPOT_CHARGE_INTERVAL_MS),
      )

      for (; charged < due; charged++) {
        const consumed = itemStoreApi.getState().consumeItem(spot.id)

        if (!consumed) continue

        void energyDispatch['Energy-charge']({
          actorId: PLAYER_ACTOR_ID,
          amount: consumed.amount,
        })
      }

      // 補給の残りあり: 次の時刻を待つ
      if (charged < count) return

      unsubscribeChargeRef.current?.()
      unsubscribeChargeRef.current = undefined
      playerActivityStoreApi.getState().setActivity('idle')
    })
  })
}
