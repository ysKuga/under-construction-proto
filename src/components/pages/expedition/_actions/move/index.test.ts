import { describe, expect, it, vi } from 'vitest'

import { createActorsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors/store'
import {
  createGameClockStore,
  createTimelineStore,
} from '@/features/action-timeline'

import { createEnergyStore } from '../../_stores/energy/store'
import { createGamePhaseStore } from '../../_stores/game-phase/store'

import { MoveSituation, OnEntered } from './types'

import { createMoveIntent, createMoveResolver } from '.'

/** 1 マスの移動時間 */
const MOVE_MS = 100
/** 移動する actor */
const ACTOR_ID = 'bot'

/** 時計を手で進めて、(0,0) の actor を動かす */
const setup = () => {
  /** (2,0) が障害物、(0,0)-(0,1) の間が一方通行の壁の盤面 */
  const situation: MoveSituation = {
    actorsStore: createActorsStore({ [ACTOR_ID]: { q: 0, r: 0 } }),
    energyStore: createEnergyStore(),
    gamePhaseStore: createGamePhaseStore(),
    stageLayout: {
      obstacles: [{ q: 2, r: 0 }],
      oneWays: [{ exitDirection: 'lower-right', q: 0, r: 1 }],
    },
  }
  const clock = createGameClockStore()
  const timeline = createTimelineStore()
  const onEntered = vi.fn<OnEntered>()

  clock.subscribe(({ now }) => timeline.getState().advance(now))
  timeline
    .getState()
    .registerResolver('move', createMoveResolver(situation, onEntered))

  /** (q, r) への移動の企図を現在時刻から足す */
  const move = (q: number, r: number) =>
    timeline
      .getState()
      .add(
        createMoveIntent(`${q},${r}`, ACTOR_ID, { q, r }, MOVE_MS),
        clock.getState().now,
      )
  /** 今の位置 */
  const getCell = () => situation.actorsStore.getState().actors[ACTOR_ID]
  /** 記録された結果（時刻順） */
  const getOutcomes = () =>
    timeline
      .getState()
      .log.flatMap(({ at, outcome }) =>
        outcome ? [{ at, kind: outcome.kind }] : [],
      )

  return { clock, getCell, getOutcomes, move, onEntered, situation, timeline }
}

describe('移動の結果の処理', () => {
  it('移動の開始時に位置を更新し、移動時間が経つまで企図を続ける', () => {
    const { clock, getCell, move, onEntered, timeline } = setup()

    move(1, 0)

    expect(getCell()).toEqual({ q: 1, r: 0 })
    expect(onEntered).toHaveBeenCalledExactlyOnceWith(ACTOR_ID, { q: 1, r: 0 })

    clock.getState().advance(MOVE_MS - 1)
    expect(timeline.getState().timeline.active).toHaveLength(1)

    clock.getState().advance(1)
    expect(timeline.getState().timeline.active).toEqual([])
  })

  it('経路の途中の障害物で止まり、残りの企図を取り下げる', () => {
    const { clock, getCell, getOutcomes, move, onEntered } = setup()

    move(1, 0)
    move(2, 0)
    move(3, 0)
    clock.getState().advance(MOVE_MS * 5)

    expect(getOutcomes()).toEqual([
      { at: 0, kind: 'entered' },
      { at: MOVE_MS, kind: 'blocked' },
    ])
    expect(getCell()).toEqual({ q: 1, r: 0 })
    expect(onEntered).toHaveBeenCalledTimes(1)
  })

  it.each<{
    cell: [number, number]
    name: string
    prepare?: (situation: MoveSituation) => void
  }>([
    { cell: [2, 1], name: '隣接しない' },
    { cell: [0, 1], name: '一方通行の壁を跨ぐ' },
    {
      cell: [1, 0],
      name: 'EN 切れ',
      prepare: ({ energyStore }) =>
        energyStore
          .getState()
          .consume(
            ACTOR_ID,
            energyStore.getState().getEnergyInfo(ACTOR_ID).max,
          ),
    },
    {
      cell: [1, 0],
      name: 'ゴール後',
      prepare: ({ gamePhaseStore }) => gamePhaseStore.getState().reachGoal(),
    },
  ])('進入できなければ元のセルに留まる（$name）', ({ cell, prepare }) => {
    const { getCell, getOutcomes, move, onEntered, situation } = setup()

    prepare?.(situation)
    move(...cell)

    expect(getOutcomes()).toEqual([{ at: 0, kind: 'blocked' }])
    expect(getCell()).toEqual({ q: 0, r: 0 })
    expect(onEntered).not.toHaveBeenCalled()
  })
})
