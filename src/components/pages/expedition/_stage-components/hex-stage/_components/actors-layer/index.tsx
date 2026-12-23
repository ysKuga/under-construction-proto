import { memo } from 'react'
import { shallow } from 'zustand/shallow'

import { Actor as ActorType } from '@/types/theater/actor'

import { useActorsStore } from '../../_stores/actors'

import { Actor } from './_components/actor'

type ActorsLayerProps = {
  /**
   * actorId ごとの bot と共有する EventTarget（省略可）
   *
   * - 含まれない actor は instance 固有のものを生成する
   */
  actorEventTargets?: Partial<Record<ActorType['id'], EventTarget>>
  /** 歩行中の体の上下(body-bobbing)の最大持ち上げ量(world)（省略時は `BODY_BOBBING_DEFAULTS.height`） */
  bodyBobHeight?: number
  /** 列数 */
  cols: number
  /** 移動中に walking action(歩行モーション)を再生するか */
  enableWalking: boolean
  /** 六角形の外接円半径 (px) */
  hexSize: number
  /** walking の脚振り角の振幅(rad)（省略時は `WALKING_DEFAULTS.swingAngle` = `0.5`） */
  legSwingAngle?: number
  /**
   * walking の脚振り周期(`cycleSec`)の上限(秒)（省略時は `1.2`）
   *
   * - 歩幅(`swingAngle`)は変えず、周期の伸びだけをここで頭打ちにする
   */
  maxWalkCycleSec?: number
  /** セル間移動アニメーションの所要時間(ms)（省略時は `300`） */
  moveDurationMs?: number
  /**
   * actor のセル間移動アニメーション(位置決め div の CSS transition)完了時(省略可)
   *
   * - `left`/`top` それぞれの `transitionend` で二重に呼ばれても安全な実装にすること
   */
  onArrived?: (actorId: ActorType['id']) => void
  /** 行数 */
  rows: number
  /** actor (box-bot-01) の一辺 px。マスサイズとは独立 */
  size: number
}

/**
 * hex グリッド上の actor 一覧の表示
 *
 * - actors store の actorId の一覧のみ購読し、全 actor を同じ `Actor` で並べる。
 *   player・mob を区別しない
 * - actor の移動では一覧が変わらないため再レンダリングしない。spawn/despawn のときのみ
 *   再レンダリングする(issue #215)
 * - `React.memo` 化済み（issue-181-en backlog）。EN 残量等 expedition 固有の状態変化に
 *   巻き込まれず再レンダリングしないため、呼び出し元は `onArrived`・`actorEventTargets`
 *   等の props を安定化すること
 * - visibility registry・ref registry 化は対象外（試作スコープ、issue #162）
 */
export const ActorsLayer = memo((props: ActorsLayerProps) => {
  const {
    actorEventTargets,
    maxWalkCycleSec = 1.2,
    moveDurationMs = 300,
    ...actorProps
  } = props

  /** actorId の一覧 */
  const actorIds = useActorsStore((state) => Object.keys(state.actors), shallow)

  return actorIds.map((actorId) => (
    <Actor
      {...actorProps}
      actorId={actorId}
      eventTarget={actorEventTargets?.[actorId]}
      key={actorId}
      maxWalkCycleSec={maxWalkCycleSec}
      moveDurationMs={moveDurationMs}
    />
  ))
})

ActorsLayer.displayName = 'ActorsLayer'
