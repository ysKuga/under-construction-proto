import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

import { useEventDispatcher, useEventListener } from '@/hooks/event'

import {
  ACTION_DROP,
  ACTION_DROP_END,
  DROP_DEPTH,
  DROP_DUR,
} from '../index.constants'
import { useBoxBotEventTarget, useBoxBotRefs } from '../index.contexts'
import type { BoxBotModelProps } from '../index.types'

/**
 * 落下(drop) action の購読・可視化
 *
 * - 足元の穴へ落ちるように、重力で加速しながら床の下へ落ちる。転倒(`useFallAction`)とは別 action
 * - 落ち終わると bot を隠し、`ACTION_DROP_END` を発行する。元の位置へは戻らない
 * - 落ちる間の腕上げは `useArmToggle` が行う
 * - `rootRef` の高さは `useJumpAction` が毎フレーム書き直すため、その後に呼び出し、\
 *   落ちた距離を差し引く(ジャンプ中に始めても、跳ねた高さから続けて落ちる)
 *
 * @param props BoxBotModel に渡される props
 */
export const useDropAction = (
  props: Omit<BoxBotModelProps, 'eventTarget'>,
): void => {
  const { interactive } = props

  /** 落下の経過秒数(-1: 落ちていない) */
  const dropRef = useRef(-1)
  const { rootRef } = useBoxBotRefs()
  const eventTarget = useBoxBotEventTarget()
  const dispatch = useEventDispatcher(eventTarget)

  /** 落下を始める */
  const dropAction = () => {
    /** 落ち始めているか(落ち終わった後を含む) */
    const isStarted = dropRef.current >= 0

    // 操作が無効、または落ち始めている: 何もしない
    if (!interactive || isStarted) return

    dropRef.current = 0
  }

  // 腕を上げる処理(`useArmToggle`)と同じイベントを購読する
  useEventListener(ACTION_DROP, dropAction, {
    allowMultiple: true,
    target: eventTarget,
  })

  // 経過時間に応じて rootRef を下げ、落ち終わりを伝える
  useFrame((_, dt) => {
    if (!rootRef.current) return

    /** 落ちている途中か(始める前と、落ち終わって隠した後を除く) */
    const isDropping = dropRef.current >= 0 && rootRef.current.visible

    // 落ちている途中でない: 何もしない
    if (!isDropping) return

    dropRef.current += dt
    // 重力による加速: 落ちた距離は時間の 2 乗に比例する
    rootRef.current.position.y -= DROP_DEPTH * (dropRef.current / DROP_DUR) ** 2

    /** 落ち終わったか */
    const isEnded = dropRef.current >= DROP_DUR

    // 落ち終わった: bot を隠し、呼び出し側へ伝える
    if (isEnded) {
      rootRef.current.visible = false
      void dispatch(ACTION_DROP_END)
    }
  })
}
