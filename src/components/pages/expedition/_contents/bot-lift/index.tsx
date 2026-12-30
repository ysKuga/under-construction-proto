'use client'

import { useEffectLiftOnDrag } from './_hooks/use-effect-lift-on-drag'
import { useLiftGuardEventListener } from './_hooks/use-lift-guard-event-listener'

/**
 * player の bot をつかんで上へ持ち上げる操作を有効にする
 *
 * - 離すと、その高さから落ちて弾む
 * - 描画は持たない（bot の本体は `HexStage` が描く）
 */
export const BotLift = () => {
  useLiftGuardEventListener()
  useEffectLiftOnDrag()

  return null
}
