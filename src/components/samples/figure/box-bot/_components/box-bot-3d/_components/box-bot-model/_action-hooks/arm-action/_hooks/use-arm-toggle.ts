import * as React from 'react'

import { useEventListener } from '@/hooks/event'

import { ACTION_DROP } from '../../../index.constants'
import type { ArmSideState } from '../../../index.types'

/**
 * 片腕(左右いずれか)の上げ下げの購読(toggle・落下)
 *
 * - `eventType` の受信(state 切替)を `useEventListener` で行う。クリック起点\
 *   (`clickArmLeft`/`clickArmRight`、`useClickActions`)・外部起点\
 *   (`useBoxBotActionDispatcher`)いずれも同じイベントを dispatch するため、実行判定が一本化される
 * - 落下(`ACTION_DROP`)では、今の状態によらず上げる。落下は元へ戻らないため、下げない
 * - `interactive` による制御も実行側で行う
 */
export const useArmToggle = (
  interactive: boolean,
  eventTarget: EventTarget,
  eventType: string,
): ArmSideState => {
  const [up, setUp] = React.useState(false)

  const toggleAction = () => {
    if (!interactive) return
    setUp((v) => !v)
  }

  /** 落下の間、腕を上げる */
  const raiseAction = () => {
    if (!interactive) return
    setUp(true)
  }

  useEventListener(eventType, toggleAction, { target: eventTarget })
  // 左右の腕と `useDropAction` が同じイベントを購読する
  useEventListener(ACTION_DROP, raiseAction, {
    allowMultiple: true,
    target: eventTarget,
  })

  return { up }
}
