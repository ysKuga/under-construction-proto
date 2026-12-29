import { match } from 'ts-pattern'

import {
  GameClockStore,
  Intent,
  OutcomeResolver,
  TimelineStore,
} from '@/features/action-timeline/types'
import { Actor } from '@/types/theater/actor'

import {
  ENERGY_ACTION_DURATION_MS,
  ENERGY_ACTION_KINDS,
  ENERGY_OUT_PRE_ACTION_MS,
} from './constants'
import { EnergyActionKind, EnergySituation } from './types'

/**
 * EN の残量に対して actor がとるべきアクションを決める
 *
 * - EN が尽きていて予防姿勢でなければ `energy-out`、EN が戻っていて予防姿勢なら `energy-recover`
 * - 移動中は、EN が尽きていても決めない
 * - 演出を許可しないフェーズ（ゴール後）では `energy-out` を決めない
 *
 * @param situation 判定で読む状況
 * @param actorId 対象の actor
 * @returns とるべきアクション。今のままでよければ `undefined`
 */
export const decideEnergyAction = (
  situation: EnergySituation,
  actorId: Actor['id'],
): EnergyActionKind | undefined => {
  const { actorsStore, energyStore, gamePhaseStore } = situation
  /** EN が尽きているか */
  const isDepleted = energyStore.getState().getEnergyInfo(actorId).current <= 0

  return (
    match(actorsStore.getState().actors[actorId].currentAction)
      // 移動中: 止まるまで決めない
      .with('move', () => undefined)
      // 予防姿勢をとっている: EN が戻っていれば復帰する
      .with('energy-out', () => (isDepleted ? undefined : 'energy-recover'))
      // 止まっている: EN が尽きていて、演出を許可するフェーズなら始める
      .with(undefined, () =>
        isDepleted && gamePhaseStore.getState().allows('performEnergyOut')
          ? 'energy-out'
          : undefined,
      )
      .exhaustive()
  )
}

/**
 * EN 切れ・復帰の企図を作る
 *
 * - EN 切れは、停止箇所でのタメ（`ENERGY_OUT_PRE_ACTION_MS`）の後に予防姿勢をとる
 * - 演出の間は企図を続け、同じ actor の次の企図を待たせる
 *
 * @param id 企図の識別子
 * @param actorId 対象の actor
 * @param kind アクションの種類
 */
export const createEnergyIntent = (
  id: Intent['id'],
  actorId: Actor['id'],
  kind: EnergyActionKind,
): Intent => ({
  action: { kind },
  actorId,
  id,
  phases: [
    {
      duration: kind === 'energy-out' ? ENERGY_OUT_PRE_ACTION_MS : 0,
      phase: 'pre-action',
    },
    { duration: 0, phase: 'execution' },
    { duration: ENERGY_ACTION_DURATION_MS[kind], phase: 'outcome' },
  ],
})

/**
 * EN 切れ・復帰の企図に対する結果の処理を作る（`energy-out`・`energy-recover` の両方へ登録する）
 *
 * - 結果: 実行の時点でもとるべきアクションなら `performed`、状況が変わっていれば `unneeded`
 *   （タメの間に EN が戻った等。姿勢は変えない）
 * - `unneeded` も成功として扱う（失敗にすると、順番待ちの企図まで取り下げられるため）
 * - 予防姿勢の間、actor の今のアクションを `energy-out` にする。企図が終わっても残し、復帰で消す
 *
 * @param situation 判定で読み、今のアクションを更新する状況
 */
export const createEnergyResolver = (
  situation: EnergySituation,
): OutcomeResolver => ({
  apply: ({ action, actorId }, { kind }) => {
    // 状況が変わっていた: 姿勢を変えない
    if (kind === 'unneeded') return

    situation.actorsStore
      .getState()
      .setCurrentAction(
        actorId,
        action?.kind === 'energy-out' ? 'energy-out' : undefined,
      )
  },
  resolve: ({ action, actorId }) => ({
    isSuccess: true,
    kind:
      decideEnergyAction(situation, actorId) === action?.kind
        ? 'performed'
        : 'unneeded',
  }),
})

/** EN 切れに関わるアクションの種類か */
const isEnergyAction = (kind: string) =>
  ENERGY_ACTION_KINDS.some((energyKind) => energyKind === kind)

/**
 * EN の増減・actor の停止に合わせて、EN 切れ・復帰の企図を足す
 *
 * - EN・今のアクションが変わるたび、全 actor のとるべきアクションを決め直す
 *   - 移動中は決めず、止まった時（今のアクションが消えた時）に決める
 * - 既に EN 切れ・復帰の企図がある actor へは足さない。その企図を終えた時に決め直す
 * - 結果の処理もここで登録する
 *
 * @param situation 判定で読み、今のアクションを更新する状況
 * @param clock ゲーム内の時計の store
 * @param timeline 企図を足すタイムラインの store
 * @returns 止める関数
 */
export const runEnergyActions = (
  situation: EnergySituation,
  clock: GameClockStore,
  timeline: TimelineStore,
): (() => void) => {
  const { actorsStore, energyStore } = situation
  /** 足した企図の数（企図の識別子に使う） */
  let count = 0

  /** 全 actor のとるべきアクションを決め、要れば企図を足す */
  const decide = () => {
    for (const actorId of Object.keys(actorsStore.getState().actors)) {
      const { add, timeline: current } = timeline.getState()
      /** EN 切れ・復帰の企図が進行中・順番待ちか */
      const isPending = [
        ...current.active.map(({ intent }) => intent),
        ...current.queued,
      ].some(
        ({ action, actorId: id }) =>
          id === actorId && action !== undefined && isEnergyAction(action.kind),
      )
      /** とるべきアクション */
      const kind = isPending
        ? undefined
        : decideEnergyAction(situation, actorId)

      // 今のままでよい: 企図を足さない
      if (!kind) continue

      count += 1
      add(
        createEnergyIntent(`energy-${count}`, actorId, kind),
        clock.getState().now,
      )
    }
  }

  /** 企図を終えたら、その間の変化に合わせて決め直す */
  const resolver: OutcomeResolver = {
    ...createEnergyResolver(situation),
    complete: decide,
  }
  /** 止める処理の一覧 */
  const stops = [
    ...ENERGY_ACTION_KINDS.map((kind) =>
      timeline.getState().registerResolver(kind, resolver),
    ),
    actorsStore.subscribe(decide),
    energyStore.subscribe(decide),
  ]

  return () => stops.forEach((stop) => stop())
}
