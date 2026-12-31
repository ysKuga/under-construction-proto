'use client'

import { useMoveTimingReadout } from './index.hooks'

/**
 * 移動の終了時刻の比較（GM の所要時間による終了と画面の到達）
 *
 * - 移動を所要時間で終える方針が演出と揃うかの観察用（issue #435）
 * - 到達はマスの中心の範囲内に入った時点のため、画面の停止より早い
 * - 自動移動では途中のマスでも更新する
 */
export const MoveTimingReadout = () => {
  const moveTimingReadout = useMoveTimingReadout()

  if (!moveTimingReadout) {
    return <span className="text-sm text-gray-500">移動の終了 未計測</span>
  }

  const { arrivedAt, gmEndsAt } = moveTimingReadout

  return (
    <span className="text-sm tabular-nums text-gray-500">
      移動の終了 GM {Math.round(gmEndsAt)} / 到達 {Math.round(arrivedAt)}（差{' '}
      {Math.round(arrivedAt - gmEndsAt)}）
    </span>
  )
}
