'use client'

import { useEffectDropOnPhaseStarting } from './_hooks/use-effect-drop-on-phase-starting'

/**
 * フェーズ `starting`（ゲームの開始時の演出中）に紐づく処理をまとめる
 *
 * - player を画面の上から落とし、着地で `playing` へ進める
 */
export const StartingPhase = () => {
  useEffectDropOnPhaseStarting()

  return null
}
