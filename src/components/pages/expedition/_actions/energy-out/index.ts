import { Intent, OutcomeResolver } from '@/features/action-timeline/types'
import { Actor } from '@/types/theater/actor'

import {
  ENERGY_ACTION_DURATION_MS,
  ENERGY_OUT_PRE_ACTION_MS,
} from './constants'
import { EnergyActionKind, EnergySituation } from './types'

/**
 * EN の残量に対して actor がとるべきアクションを決める
 *
 * - EN が尽きていて予防姿勢でなければ `energy-out`、EN が戻っていて予防姿勢なら `energy-recover`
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
  /** 予防姿勢をとっているか */
  const isEnergyOut =
    actorsStore.getState().currentActions[actorId] === 'energy-out'

  // 予防姿勢をとっている: EN が戻っていれば復帰する
  if (isEnergyOut) return isDepleted ? undefined : 'energy-recover'

  /** EN 切れの演出を始めるか */
  const shouldStart =
    isDepleted && gamePhaseStore.getState().allows('performEnergyOut')

  return shouldStart ? 'energy-out' : undefined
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
