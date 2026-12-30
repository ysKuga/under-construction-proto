import { describe, expect, it } from 'vitest'

import { createActorsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors/store'
import {
  createGameClockStore,
  createTimelineStore,
} from '@/features/action-timeline'

import { createEnergyStore } from '../../_stores/energy/store'
import { createGamePhaseStore } from '../../_stores/game-phase/store'

import {
  ENERGY_ACTION_DURATION_MS,
  ENERGY_OUT_PRE_ACTION_MS,
} from './constants'
import { EnergyActionKind, EnergySituation } from './types'

import { createEnergyIntent, createEnergyResolver, decideEnergyAction } from '.'

/** 対象の actor */
const ACTOR_ID = 'bot'

/** 時計を手で進めて、EN の増減に対する actor のアクションを見る */
const setup = () => {
  const situation: EnergySituation = {
    actorsStore: createActorsStore({ [ACTOR_ID]: { q: 0, r: 0 } }),
    energyStore: createEnergyStore(),
    gamePhaseStore: createGamePhaseStore(),
  }
  /** 手で進める時計 */
  const clock = createGameClockStore()
  /** 時計で進むタイムライン */
  const timeline = createTimelineStore()
  /** EN 切れ・復帰の結果の処理 */
  const resolver = createEnergyResolver(situation)

  clock.subscribe(({ now }) => timeline.getState().advance(now))
  timeline.getState().registerResolver('energy-out', resolver)
  timeline.getState().registerResolver('energy-recover', resolver)

  /** 足した企図の数 */
  let count = 0
  /** 企図を現在時刻から足す */
  const add = (kind: EnergyActionKind) => {
    count += 1
    timeline
      .getState()
      .add(
        createEnergyIntent(`energy-${count}`, ACTOR_ID, kind),
        clock.getState().now,
      )
  }
  /** 時計を進める */
  const advance = (ms: number) => clock.getState().advance(ms)
  /** EN を使い切る */
  const deplete = () => situation.energyStore.getState().consume(ACTOR_ID, 100)
  /** EN を補給する */
  const charge = () => situation.energyStore.getState().charge(ACTOR_ID, 5)
  /** 今のアクション */
  const getAction = () =>
    situation.actorsStore.getState().actors[ACTOR_ID].currentAction
  /** とるべきアクション */
  const decide = () => decideEnergyAction(situation, ACTOR_ID)

  return {
    add,
    advance,
    charge,
    decide,
    deplete,
    getAction,
    situation,
    timeline,
  }
}

describe('EN 切れ・復帰の結果の処理', () => {
  it('タメの後に予防姿勢をとり、企図が終わっても続ける', () => {
    const { add, advance, deplete, getAction, timeline } = setup()

    deplete()
    add('energy-out')

    advance(ENERGY_OUT_PRE_ACTION_MS - 1)
    expect(getAction()).toBeUndefined()

    advance(1)
    expect(getAction()).toBe('energy-out')

    advance(ENERGY_ACTION_DURATION_MS['energy-out'])
    expect(timeline.getState().timeline.active).toEqual([])
    expect(getAction()).toBe('energy-out')
  })

  it('時計が止まっている間はタメも進まない', () => {
    const { add, advance, deplete, getAction, timeline } = setup()

    deplete()
    add('energy-out')
    advance(0)

    expect(getAction()).toBeUndefined()
    expect(timeline.getState().timeline.active).toHaveLength(1)
  })

  it('復帰で予防姿勢をすぐ解き、演出の間は企図を続ける', () => {
    const { add, advance, charge, deplete, getAction, timeline } = setup()

    deplete()
    add('energy-out')
    advance(1000)
    charge()
    add('energy-recover')

    expect(getAction()).toBeUndefined()

    advance(ENERGY_ACTION_DURATION_MS['energy-recover'] - 1)
    expect(timeline.getState().timeline.active).toHaveLength(1)

    advance(1)
    expect(timeline.getState().timeline.active).toEqual([])
  })

  it('予防姿勢へ移る間に足した復帰は、移り終えてから行う', () => {
    const { add, advance, charge, deplete, getAction } = setup()

    deplete()
    add('energy-out')
    advance(ENERGY_OUT_PRE_ACTION_MS)
    charge()
    add('energy-recover')

    expect(getAction()).toBe('energy-out')

    advance(ENERGY_ACTION_DURATION_MS['energy-out'])
    expect(getAction()).toBeUndefined()
  })

  it('タメの間に EN が戻ったら姿勢を変えず、順番待ちの企図は続ける', () => {
    const { add, advance, charge, deplete, getAction, timeline } = setup()

    deplete()
    add('energy-out')
    add('energy-out')
    charge()
    advance(ENERGY_OUT_PRE_ACTION_MS)

    expect(getAction()).toBeUndefined()
    expect(timeline.getState().timeline.queued).toHaveLength(1)
  })
})

describe('decideEnergyAction', () => {
  it('EN の残量と姿勢から、とるべきアクションを決める', () => {
    const { charge, decide, deplete, situation } = setup()

    expect(decide()).toBeUndefined()

    deplete()
    expect(decide()).toBe('energy-out')

    situation.actorsStore.getState().setCurrentAction(ACTOR_ID, 'energy-out')
    expect(decide()).toBeUndefined()

    charge()
    expect(decide()).toBe('energy-recover')
  })

  it('ゴール後は EN が尽きても演出しない', () => {
    const { decide, deplete, situation } = setup()

    deplete()
    situation.gamePhaseStore.getState().reachGoal()

    expect(decide()).toBeUndefined()
  })
})
