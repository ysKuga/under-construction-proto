import { useRef } from 'react'

import { useEventListener } from '@/hooks/event'

import { useScaledFrame } from '../../_hooks/use-scaled-frame'
import { approach } from '../../_lib/approach'
import type { BoxBotActionContext } from '../types'

import {
  ACTION_ARM_TOGGLE,
  type ArmToggleConfig,
  type ArmToggleOverride,
} from './config'

/** これ以下なら「下げきった」とみなす角度 (rad) */
const SETTLED_EPS = 1e-3

/** arm-toggle が host から必要とする操作面 */
type ArmToggleHost = Pick<
  BoxBotActionContext<ArmToggleConfig>,
  'applyArmLift' | 'config' | 'eventTarget' | 'interactive' | 'timeScale'
>

/**
 * 左右の腕の上げ下げ toggle action の購読・可視化
 *
 * - `ACTION_ARM_TOGGLE`(外部 dispatch)を購読。`detail.side`(既定 `'both'`)で指定された腕の\
 *   up/down 状態をトグルする。`detail.isUp` 指定時は反転せず、その状態にする
 * - 目標角は左 `-upDelta` / 右 `+upDelta`(下げ時は 0)。`approach` で毎フレーム補間し、\
 *   `host.applyArmLift`(adapter が左右の腕グループの `rotation.z` へ)で反映する。\
 *   現在角(`leftZRef` / `rightZRef`)はこの action がローカルに持ち、補間を所有する\
 *   (host は書くだけ)
 * - `detail.upDelta` 指定時は持ち上げ角を上書きする(以後のトグルにも引き継ぐ)。省略時は `config.upDelta`
 * - `detail.approachRate` 指定時は補間の速さをこの回だけ上書きする（以後のトグルへ引き継がない）
 * - `config.initialUp` なら、両腕を `config.upDelta` まで上げた状態で始める
 * - fall の腕引き寄せ(`rotation.x`)とは軸が別なので、同時に適用されても破綻しない
 * - 上げ下げ状態(`*UpRef`)は `useState` でなく `useRef`。JSX 再レンダーに関与しないため\
 *   (r3f-state ルール)。両腕が下げきっている間は `useFrame` を早期 return する
 *
 * @param host アクション実行に必要な操作面(adapter が実装)
 */
export const useArmToggle = (host: ArmToggleHost): void => {
  const { applyArmLift, config, eventTarget, interactive, timeScale } = host

  /** 最初の持ち上げ角 (rad、右腕の向き) */
  const initialZ = config.initialUp ? config.upDelta : 0

  /** 左腕が上がっているか */
  const leftUpRef = useRef(config.initialUp)
  /** 右腕が上がっているか */
  const rightUpRef = useRef(config.initialUp)
  /** 左腕の現在の持ち上げ角 (rad) */
  const leftZRef = useRef(-initialZ)
  /** 右腕の現在の持ち上げ角 (rad) */
  const rightZRef = useRef(initialZ)
  /** dispatch で上書きされた持ち上げ角 (rad)。未指定なら `config.upDelta` */
  const upDeltaRef = useRef<number | undefined>(undefined)
  /** dispatch で上書きされた補間の減衰係数。未指定なら `config.approachRate` */
  const approachRateRef = useRef<number | undefined>(undefined)

  const onArmToggle = (e: Event) => {
    if (!interactive) return

    const detail = (e as CustomEvent<ArmToggleOverride | undefined>).detail
    const side = detail?.side ?? 'both'
    if (detail?.upDelta !== undefined) upDeltaRef.current = detail.upDelta
    approachRateRef.current = detail?.approachRate
    if (side === 'left' || side === 'both')
      leftUpRef.current = detail?.isUp ?? !leftUpRef.current
    if (side === 'right' || side === 'both')
      rightUpRef.current = detail?.isUp ?? !rightUpRef.current
  }

  useEventListener(ACTION_ARM_TOGGLE, onArmToggle, { target: eventTarget })

  useScaledFrame(timeScale, (dt) => {
    // 両腕が下げきって静止しているなら書かない
    if (
      !leftUpRef.current &&
      !rightUpRef.current &&
      Math.abs(leftZRef.current) < SETTLED_EPS &&
      Math.abs(rightZRef.current) < SETTLED_EPS
    )
      return

    /** 補間の減衰係数（上書きが無ければ config の値） */
    const approachRate = approachRateRef.current ?? config.approachRate
    const upDelta = upDeltaRef.current ?? config.upDelta
    const leftTarget = leftUpRef.current ? -upDelta : 0
    const rightTarget = rightUpRef.current ? upDelta : 0

    leftZRef.current = approach(leftZRef.current, leftTarget, approachRate, dt)
    rightZRef.current = approach(
      rightZRef.current,
      rightTarget,
      approachRate,
      dt,
    )

    applyArmLift({ left: leftZRef.current, right: rightZRef.current })
  })
}
