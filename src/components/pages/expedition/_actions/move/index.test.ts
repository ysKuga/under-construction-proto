import { describe, expect, it, vi } from 'vitest'

import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import { createActorsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors/store'
import {
  createGameClockStore,
  createTimelineStore,
} from '@/features/action-timeline'

import { createEnergyStore } from '../../_stores/energy/store'
import { createGamePhaseStore } from '../../_stores/game-phase/store'

import { MoveSituation, OnEntered, OnPathEnded, OnStopped } from './types'

import { createMoveIntent, createMoveResolver, createPathMoveIntents } from '.'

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
  const onPathEnded = vi.fn<OnPathEnded>()
  const onStopped = vi.fn<OnStopped>()

  clock.subscribe(({ now }) => timeline.getState().advance(now))
  timeline
    .getState()
    .registerResolver(
      'move',
      createMoveResolver(situation, onEntered, onPathEnded, onStopped),
    )

  /** (q, r) への移動の企図を現在時刻から足す */
  const move = (q: number, r: number) =>
    timeline
      .getState()
      .add(
        createMoveIntent(`${q},${r}`, ACTOR_ID, { q, r }, MOVE_MS),
        clock.getState().now,
      )
  /** 経路に沿った移動の企図の並びを現在時刻から足す */
  const followPath = (path: HexCell[]) =>
    createPathMoveIntents('path', ACTOR_ID, path, MOVE_MS).forEach((intent) =>
      timeline.getState().add(intent, clock.getState().now),
    )
  /** 今の位置 */
  const getCell = () => situation.actorsStore.getState().actors[ACTOR_ID].cell
  /** 今のアクション */
  const getAction = () =>
    situation.actorsStore.getState().actors[ACTOR_ID].currentAction
  /** 記録された結果（時刻順） */
  const getOutcomes = () =>
    timeline
      .getState()
      .log.flatMap(({ at, outcome }) =>
        outcome ? [{ at, kind: outcome.kind }] : [],
      )

  return {
    clock,
    followPath,
    getAction,
    getCell,
    getOutcomes,
    move,
    onEntered,
    onPathEnded,
    onStopped,
    situation,
    timeline,
  }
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

describe('経路に沿った移動', () => {
  it('1 マスずつ進み、最後の移動を終えた時に終了を伝える', () => {
    const { clock, followPath, getCell, onEntered, onPathEnded } = setup()
    /** 最後と同じマスを途中でも通る経路 */
    const path = [
      { q: 1, r: 0 },
      { q: 1, r: 1 },
      { q: 1, r: 0 },
    ]

    followPath(path)
    expect(getCell()).toEqual({ q: 1, r: 0 })

    clock.getState().advance(MOVE_MS)
    expect(getCell()).toEqual({ q: 1, r: 1 })

    clock.getState().advance(MOVE_MS * 2 - 1)
    expect(onEntered.mock.calls.map(([, cell]) => cell)).toEqual(path)
    expect(onPathEnded).not.toHaveBeenCalled()

    clock.getState().advance(1)
    expect(onPathEnded).toHaveBeenCalledExactlyOnceWith(ACTOR_ID)
  })

  it('途中で進入できなければ、進入できなかったセルを 1 回だけ伝える', () => {
    const { clock, followPath, getCell, onPathEnded } = setup()

    followPath([
      { q: 1, r: 0 },
      { q: 2, r: 0 },
      { q: 3, r: 0 },
    ])
    clock.getState().advance(MOVE_MS * 5)

    expect(getCell()).toEqual({ q: 1, r: 0 })
    expect(onPathEnded).toHaveBeenCalledExactlyOnceWith(ACTOR_ID, {
      q: 2,
      r: 0,
    })
  })

  it('経路でない移動では終了を伝えない', () => {
    const { clock, move, onPathEnded } = setup()

    move(1, 0)
    clock.getState().advance(MOVE_MS)
    move(2, 0)
    clock.getState().advance(MOVE_MS)

    expect(onPathEnded).not.toHaveBeenCalled()
  })
})

describe('今のアクションと停止', () => {
  it('1 マスの移動の間だけ move になり、終わりに停止を伝える', () => {
    const { clock, getAction, move, onStopped } = setup()

    move(1, 0)
    clock.getState().advance(MOVE_MS - 1)
    expect(getAction()).toBe('move')
    expect(onStopped).not.toHaveBeenCalled()

    clock.getState().advance(1)
    expect(getAction()).toBeUndefined()
    expect(onStopped).toHaveBeenCalledExactlyOnceWith(ACTOR_ID)
  })

  it('経路の途中のマスで途切れず、最後のマスで消えて停止を伝える', () => {
    const { clock, followPath, getAction, onStopped, situation } = setup()
    /** 変化した順の今のアクション */
    const changes: (string | undefined)[] = []

    situation.actorsStore.subscribe(({ actors }, prev) => {
      /** 今のアクションが変わったか */
      const isChanged =
        actors[ACTOR_ID].currentAction !== prev.actors[ACTOR_ID].currentAction

      if (isChanged) changes.push(actors[ACTOR_ID].currentAction)
    })
    followPath([
      { q: 1, r: 0 },
      { q: 1, r: 1 },
    ])

    clock.getState().advance(MOVE_MS)
    expect(getAction()).toBe('move')
    expect(onStopped).not.toHaveBeenCalled()

    clock.getState().advance(MOVE_MS)
    expect(changes).toEqual(['move', undefined])
    expect(onStopped).toHaveBeenCalledTimes(1)
  })

  it('経路の途中で止まったら、その時点で消え、経路の終了より先に停止を伝える', () => {
    const { clock, followPath, getAction, onPathEnded, onStopped } = setup()

    followPath([
      { q: 1, r: 0 },
      { q: 2, r: 0 },
    ])
    clock.getState().advance(MOVE_MS)

    expect(getAction()).toBeUndefined()
    expect(onStopped).toHaveBeenCalledTimes(1)
    expect(onStopped).toHaveBeenCalledBefore(onPathEnded)
  })
})
