'use client'

import { useEffectDropOnMount } from './drop'

/**
 * expedition の演出を有効化する
 *
 * - 演出を足す時は、`_performances/<演出>/` へ作り、始める hook をここへ 1 行足す
 */
export const ExpeditionPerformances = () => {
  useEffectDropOnMount()

  return null
}
