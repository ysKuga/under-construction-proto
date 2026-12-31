'use client'

import { TIME_SCALE_OPTIONS } from '@/features/action-timeline'

import { useGameClockStore } from '../../../../_stores/game-clock'
import {
  DEBUG_CONTROL_CLASS_NAME,
  DEBUG_ROW_CLASS_NAME,
} from '../../index.constants'

/**
 * ゲーム内の時計の進行速度の切替（停止・スロー・等倍・加速）
 *
 * - `game-clock` store へ書き込む。時計の時刻で進む処理（EN スポットの補給等）と、画面の移動・歩行の速さが変わる
 * - 進行速度の購読は本コンポーネント内に閉じ、変化時にデバッグ要素全体を再レンダリングさせない
 */
export const TimeScaleSelect = () => {
  /** 実時間に対する進行速度 */
  const timeScale = useGameClockStore((state) => state.timeScale)
  /** 進行速度を設定する */
  const setTimeScale = useGameClockStore((state) => state.setTimeScale)

  return (
    <label className={DEBUG_ROW_CLASS_NAME}>
      進行速度
      <select
        className={DEBUG_CONTROL_CLASS_NAME}
        onChange={(event) => setTimeScale(Number(event.target.value))}
        value={timeScale}
      >
        {TIME_SCALE_OPTIONS.map(({ label, value }) => (
          <option key={value} value={value}>
            {label}（×{value}）
          </option>
        ))}
      </select>
    </label>
  )
}
