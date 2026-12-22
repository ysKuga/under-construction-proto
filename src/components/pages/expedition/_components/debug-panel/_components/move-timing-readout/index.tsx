'use client'

import { useMoveTimingReadout } from './index.hooks'

/**
 * 移動の終了時刻の比較（GM の所要時間による終了と演出の到着）
 *
 * - 移動を所要時間で終える方針が演出と揃うかの観察用（issue #435）
 * - 自動移動では経路の終わりでのみ更新する（途中のマスでは停止の通知が無いため）
 */
export const MoveTimingReadout = () => {
  const moveTimingReadout = useMoveTimingReadout()

  if (!moveTimingReadout) return <span>移動の終了 未計測</span>

  const { arrivedAt, gmEndsAt } = moveTimingReadout

  return (
    <span className="tabular-nums">
      移動の終了 GM {Math.round(gmEndsAt)} / 到着 {Math.round(arrivedAt)}（差{' '}
      {Math.round(arrivedAt - gmEndsAt)}）
    </span>
  )
}
