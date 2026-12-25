import { useRef } from 'react'

import { useEventListener } from '@/hooks/event'

import { useScaledFrame } from '../../_hooks/use-scaled-frame'
import type { BoxBotActionContext } from '../types'

import {
  ACTION_ENERGY_OUT,
  ENERGY_OUT_DUR,
  ENERGY_OUT_RECOVER_DUR,
  type EnergyOutConfig,
} from './config'

/** 進行度カーブ(ease-out。0→1 で減速しながら到達) */
const ease = (p: number): number => p * (2 - p)

/** energy-out が host から必要とする操作面 */
type EnergyOutHost = Pick<
  BoxBotActionContext<EnergyOutConfig>,
  | 'applyArmAngle'
  | 'applyArmLift'
  | 'applyShadowScale'
  | 'applyTorsoTiltAngle'
  | 'config'
  | 'eventTarget'
  | 'interactive'
  | 'timeScale'
>

/**
 * EN 切れ → 予防姿勢 → (EN 補給で)復帰 action
 *
 * - 1 回の dispatch で状態をトグルする。通常時なら予防姿勢へ、予防姿勢なら復帰を起動する
 *   - 移行・復帰の途中で受けた場合は、終えてから反映する
 * - `phaseRef`: 0 通常 / 1 予防姿勢へ移行中 / 2 予防姿勢で静止 / 3 復帰中
 * - EN 切れは経路実行中に検知できる(想定内の停止)ため、fall(不意の転倒 ― シルエット中心軸で
 *   脚を含む全身を 90° 前傾・腕を頭側へ大きく引き寄せ・表示領域ずらしで崩れ落ちる)とは別の
 *   動きにする。腰(脚の付け根)を支点に上半身だけ少し前傾させ(`applyTorsoTiltAngle`、脚は
 *   接地したまま)、腕は鉛直からやや前方(`armForward`)へ垂らす ― 転倒しかけたときすぐ支えに
 *   使える準備姿勢。腕は `torsoRef` の内側にネストされているため、胴体の前傾ぶんそのままでは
 *   地面に対して傾いてしまう。`applyArmAngle`(x 軸)へ前傾と逆符号の角度を加え、胴体の前傾を
 *   打ち消して地面に対する鉛直を基準にし、`armForward` ぶん前方へ出す。`applyArmLift`
 *   (z 軸、静的な肩の開きを打ち消す方向)は既定 0(開きをそのまま残す) ― 完全に体側へ寄せると体に埋もれてほぼ見えなくなるため。
 *   「転倒を防ぐための予防姿勢・動力を使わない安定した姿勢」を表す。表示領域ずらし・
 *   接地影の持ち上げは行わない(倒れていないため)。同じ姿勢(postureRef)は共有しない ―
 *   EN 切れは経路実行の tick 停止と同時に起きるため、walking/marching 側の開始阻止は
 *   tick 側の停止で足りる
 *
 * @param host アクション実行に必要な操作面(adapter が実装)
 */
export const useEnergyOut = (host: EnergyOutHost): void => {
  const {
    applyArmAngle,
    applyArmLift,
    applyShadowScale,
    applyTorsoTiltAngle,
    config,
    eventTarget,
    interactive,
    timeScale,
  } = host

  /** 状態フェーズ。0 通常 / 1 予防姿勢へ移行中 / 2 予防姿勢で静止 / 3 復帰中 */
  const phaseRef = useRef(0)
  /** 予防姿勢をとる状態か（dispatch のたび切り替える） */
  const isOutRef = useRef(false)
  /** 現フェーズの経過秒。-1: アニメーションしていない */
  const tRef = useRef(-1)

  const onEnergyOut = (): void => {
    if (!interactive) return

    isOutRef.current = !isOutRef.current
  }

  useEventListener(ACTION_ENERGY_OUT, onEnergyOut, { target: eventTarget })

  useScaledFrame(timeScale, (dt) => {
    /** 移行・復帰の途中でなく、今の姿勢が切り替えた先と違うか */
    const shouldStart =
      tRef.current < 0 && isOutRef.current !== (phaseRef.current === 2)

    // 姿勢を切り替える: 移行・復帰を始める
    if (shouldStart) {
      phaseRef.current = isOutRef.current ? 1 : 3
      tRef.current = 0
    }

    if (tRef.current >= 0) {
      const dur =
        phaseRef.current === 1 ? ENERGY_OUT_DUR : ENERGY_OUT_RECOVER_DUR
      tRef.current += dt
      if (tRef.current >= dur) {
        phaseRef.current = phaseRef.current === 1 ? 2 : 0
        tRef.current = -1
        if (phaseRef.current === 0) {
          applyTorsoTiltAngle(0)
          applyArmAngle(0)
          applyArmLift({ left: 0, right: 0 })
          applyShadowScale(1)
        }
      }
    }

    // 通常(未発火 / 復帰後)は何もしない
    if (phaseRef.current === 0) return

    const { armForward, armLift, shadowScale, tiltAngle } = config

    let progress: number
    if (phaseRef.current === 2) {
      progress = 1
    } else if (phaseRef.current === 1) {
      progress = ease(tRef.current / ENERGY_OUT_DUR)
    } else {
      // phase 3: 復帰(前傾・腕とも p^2 で 0 へ)
      const p = tRef.current / ENERGY_OUT_RECOVER_DUR
      progress = 1 - p * p
    }

    applyTorsoTiltAngle(tiltAngle * progress)
    // 胴体前傾(torsoRef)を打ち消し(腕は torsoRef の内側)、さらに armForward ぶん手先を前方へ出す
    applyArmAngle(-(tiltAngle + armForward) * progress)
    // 静的な肩の開き(左: 負 / 右: 正、DEFAULTS.arm.*Angle)を打ち消す方向へ左右対称に加える
    applyArmLift({ left: armLift * progress, right: -armLift * progress })
    // 接地影を等倍から shadowScale 倍へ拡縮する
    applyShadowScale(1 + (shadowScale - 1) * progress)
  })
}
