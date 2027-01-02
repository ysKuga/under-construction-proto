import { describe, expect, it } from 'vitest'

import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { createActorsStore } from '@/components/pages/expedition/_stores/actors/store'
import {
  createGameClockStore,
  createTimelineStore,
} from '@/features/action-timeline'

import { createEnergyStore } from '../../_stores/energy/store'
import { createGamePhaseStore } from '../../_stores/game-phase/store'
import { createMoveResolver, createPathMoveIntents } from '../move'
import { MoveSituation } from '../move/types'

import {
  ENERGY_ACTION_DURATION_MS,
  ENERGY_OUT_PRE_ACTION_MS,
} from './constants'

import { runEnergyActions } from '.'

/** 1 マスの移動時間 */
const MOVE_MS = 300
/** 対象の actor */
const ACTOR_ID = 'bot'

/** 1 マスで EN を 1 使う actor を、時計を手で進めて動かす */
const setup = (energy: number) => {
  const situation: MoveSituation = {
    actorsStore: createActorsStore({ [ACTOR_ID]: { q: 0, r: 0 } }),
    energyStore: createEnergyStore(),
    gamePhaseStore: createGamePhaseStore(),
    stageLayout: { obstacles: [], oneWays: [] },
  }
  /** 手で進める時計 */
  const clock = createGameClockStore()
  /** 時計で進むタイムライン */
  const timeline = createTimelineStore()
  const { charge, consume, getEnergyInfo } = situation.energyStore.getState()

  consume(ACTOR_ID, getEnergyInfo(ACTOR_ID).current - energy)
  clock.subscribe(({ now }) => timeline.getState().advance(now))
  timeline.getState().registerResolver(
    'move',
    createMoveResolver(situation, (actorId) => consume(actorId, 1)),
  )

  /** 止める関数 */
  const stop = runEnergyActions(situation, clock, timeline)
  /** 経路に沿って動かす */
  const followPath = (path: HexCell[]) =>
    createPathMoveIntents('path', ACTOR_ID, path, MOVE_MS).forEach((intent) =>
      timeline.getState().add(intent, clock.getState().now),
    )

  return {
    /** 時計を 10ms ずつ進める */
    advance: (ms: number) => {
      for (let elapsed = 0; elapsed < ms; elapsed += 10) {
        clock.getState().advance(10)
      }
    },
    /** EN を補給する */
    charge: () => charge(ACTOR_ID, 5),
    clock,
    /** EN を使い切る */
    deplete: () => consume(ACTOR_ID, 100),
    followPath,
    /** 今のアクション */
    getAction: () =>
      situation.actorsStore.getState().actors[ACTOR_ID].currentAction,
    /** 終えていない企図の数 */
    getIntentCount: () => {
      const { active, queued } = timeline.getState().timeline

      return active.length + queued.length
    },
    situation,
    stop,
  }
}

describe('runEnergyActions', () => {
  it('移動で EN が尽きたら、止まってからタメの後に予防姿勢をとる', () => {
    const { advance, followPath, getAction } = setup(1)

    followPath([{ q: 1, r: 0 }])
    advance(MOVE_MS - 10)
    expect(getAction()).toBe('move')

    advance(10)
    expect(getAction()).toBeUndefined()

    advance(ENERGY_OUT_PRE_ACTION_MS - 10)
    expect(getAction()).toBeUndefined()

    advance(10)
    expect(getAction()).toBe('energy-out')
  })

  it('経路の途中で EN が尽きたら、止まってからタメの後に予防姿勢をとる（移動時間を余分に待たない）', () => {
    const { advance, followPath, getAction, situation } = setup(1)

    followPath([
      { q: 1, r: 0 },
      { q: 2, r: 0 },
      { q: 3, r: 0 },
    ])
    advance(MOVE_MS + ENERGY_OUT_PRE_ACTION_MS - 10)
    expect(getAction()).toBeUndefined()

    advance(10)

    expect(situation.actorsStore.getState().actors[ACTOR_ID].cell).toEqual({
      q: 1,
      r: 0,
    })
    expect(getAction()).toBe('energy-out')
  })

  it('補給したら復帰し、演出を終えると企図が残らない', () => {
    const { advance, charge, deplete, getAction, getIntentCount } = setup(5)

    deplete()
    advance(1000)
    expect(getAction()).toBe('energy-out')

    charge()
    expect(getAction()).toBeUndefined()
    expect(getIntentCount()).toBe(1)

    advance(ENERGY_ACTION_DURATION_MS['energy-recover'])
    expect(getIntentCount()).toBe(0)
  })

  it('予防姿勢へ移る間に補給したら、移り終えてから復帰する', () => {
    const { advance, charge, deplete, getAction } = setup(5)

    deplete()
    advance(ENERGY_OUT_PRE_ACTION_MS + 10)
    charge()
    expect(getAction()).toBe('energy-out')

    advance(ENERGY_ACTION_DURATION_MS['energy-out'])
    expect(getAction()).toBeUndefined()
  })

  it('復帰の間に再び EN が尽きたら、復帰し終えてから予防姿勢をとる', () => {
    const { advance, charge, deplete, getAction } = setup(5)

    deplete()
    advance(1000)
    charge()
    advance(100)
    deplete()
    advance(
      ENERGY_ACTION_DURATION_MS['energy-recover'] + ENERGY_OUT_PRE_ACTION_MS,
    )

    expect(getAction()).toBe('energy-out')
  })

  it('EN が 0 のまま変わり続けても、企図を重ねて足さない', () => {
    const { deplete, getIntentCount } = setup(5)

    deplete()
    deplete()
    deplete()

    expect(getIntentCount()).toBe(1)
  })

  it('時計が止まっている間は始まらず、1 回で大きく進めても同じ結果になる', () => {
    const { clock, deplete, getAction, getIntentCount } = setup(5)

    clock.getState().setTimeScale(0)
    deplete()
    clock.getState().advance(1000)
    expect(getAction()).toBeUndefined()

    clock.getState().setTimeScale(4)
    clock.getState().advance(1000)
    expect(getAction()).toBe('energy-out')
    expect(getIntentCount()).toBe(0)
  })

  it('ゴールで EN が尽きても予防姿勢をとらない', () => {
    const { advance, followPath, getAction, situation } = setup(1)

    followPath([{ q: 1, r: 0 }])
    situation.gamePhaseStore.getState().reachGoal()
    advance(2000)

    expect(getAction()).toBeUndefined()
  })

  it('止めた後は企図を足さない', () => {
    const { deplete, getIntentCount, stop } = setup(5)

    stop()
    deplete()

    expect(getIntentCount()).toBe(0)
  })
})
