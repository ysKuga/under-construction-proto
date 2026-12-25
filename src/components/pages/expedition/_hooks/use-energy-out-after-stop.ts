import { useCallback, useEffect, useRef } from 'react'

import { ENERGY_OUT_DELAY_MS } from '@/components/pages/expedition/_stores/energy/constants'
import { useHexStageEventListener } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { Actor } from '@/types/theater/actor'

/**
 * EN 切れ演出（`energyOut`）を actor の停止まで待たせる
 *
 * - 戻り値は停止まで待つ `energyOut`（`useRegisterEnergyOut` へ渡す）
 *   - 移動中でなければそのまま `energyOut` を呼ぶ
 *   - 移動中（停止後の待ち時間含む）は呼ばずに保留し、停止の `ENERGY_OUT_DELAY_MS`
 *     後に反映する（停止箇所でのタメ）
 *   - 待ち時間は、停止の時点で保留がなくても設ける\
 *     （EN 切れの通知が停止の直後に届いても、タメが縮まないように）
 * - EN は進入開始時に消費されるため、そのままでは移動時間が長いと歩いている途中で
 *   演出が始まる。EN の値・判定は変えず、演出の発火だけを停止箇所まで遅らせる
 * - 移動の開始・停止は `HexStage-move-start`/`HexStage-move-stop` を購読して知る。
 *   `actorId` が一致するイベントのみ扱う（mob を追加する際は actor ごとに呼ぶ）
 * - `energyOut` は切替式（EN 切れ/復帰で同じ action を呼ぶ）のため、保留した
 *   回数の偶奇で反映の要否を決める（偶数なら打ち消し合うため呼ばない）
 * - 到着の二重通知で `HexStage-move-stop` が 2 回届いても、移動中でなければ何もしない
 * - 移動の開始・停止は他の hook（チェックポイントへのリセットの受理判定等）も購読するため\
 *   `allowMultiple` で購読する
 *
 * @param actorId 対象 actor
 * @param energyOut box-bot-01 の energyOut action dispatcher
 */
export const useEnergyOutAfterStop = (
  actorId: Actor['id'],
  energyOut: () => Promise<void>,
): (() => Promise<void>) => {
  /** 移動中か */
  const isMovingRef = useRef(false)
  /** 移動中に呼ばれ保留した `energyOut` の回数 */
  const pendingCountRef = useRef(0)
  /** 停止後の待ち時間のタイマー（待ち時間中のみ値を持つ）。終了時に保留分を反映する */
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** タイマーから最新の energyOut を読むための ref */
  const energyOutRef = useRef(energyOut)

  useEffect(() => {
    // 毎レンダー最新の energyOut を ref へ反映する(react-hooks/refs: render 中の書込み禁止)
    energyOutRef.current = energyOut
  })

  useEffect(() => {
    // unmount 時、待ち時間中のタイマーを止める
    return () => clearTimeout(timerRef.current)
  }, [])

  useHexStageEventListener(
    'HexStage-move-start',
    useCallback(
      (event) => {
        if (event.detail.actorId !== actorId) return

        isMovingRef.current = true
      },
      [actorId],
    ),
    { allowMultiple: true },
  )

  useHexStageEventListener(
    'HexStage-move-stop',
    useCallback(
      (event) => {
        if (event.detail.actorId !== actorId || !isMovingRef.current) return

        isMovingRef.current = false

        // 直前の停止の待ち時間が残っていれば、今回の停止から数え直す
        clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => {
          timerRef.current = undefined

          // 待ち時間中に再び動き出した場合は、次の停止で反映する
          if (isMovingRef.current) return

          const shouldToggle = pendingCountRef.current % 2 === 1

          pendingCountRef.current = 0

          if (shouldToggle) void energyOutRef.current()
        }, ENERGY_OUT_DELAY_MS)
      },
      [actorId],
    ),
    { allowMultiple: true },
  )

  return useCallback(async () => {
    if (isMovingRef.current || timerRef.current !== undefined) {
      pendingCountRef.current += 1

      return
    }

    await energyOutRef.current()
  }, [])
}
