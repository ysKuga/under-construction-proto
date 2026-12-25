import { describe, expect, it } from 'vitest'

import { Intent } from '../types'

import { createGameClockStore } from './game-clock'
import { createTimelineStore } from './timeline-store'

/** 1 マスの移動にかかる時間 */
const MOVE_MS = 100
/** 壁に接した状態から、進入を拒否されるまでの時間 */
const BLOCKED_MS = 30

/** x へ進む移動の企図 */
const move = (x: number): Intent => ({
  action: { kind: 'move', x },
  actorId: 'player',
  id: `move-${x}`,
  phases: [
    { duration: MOVE_MS, phase: 'execution' },
    { duration: 0, phase: 'resolution' },
  ],
})

/** 一直線の盤面で、時計を手で進めて player を動かす */
const setup = (walls: number[]) => {
  /** 盤面の状況 */
  const world = { walls: new Set(walls), x: 0 }
  const clock = createGameClockStore()
  const timeline = createTimelineStore()
  /** 移動先が壁か */
  const isWall = (intent: Intent) => world.walls.has(intent.action?.x as number)

  clock.subscribe(({ now }) => timeline.getState().advance(now))

  /** 移動の結果の処理を外す */
  const unregister = timeline.getState().registerResolver('move', {
    apply: (intent, { isSuccess }) => {
      if (isSuccess) world.x = intent.action?.x as number
    },
    getDelay: (intent) => (isWall(intent) ? BLOCKED_MS : MOVE_MS),
    resolve: (intent) =>
      isWall(intent)
        ? { isSuccess: false, kind: 'blocked' }
        : { isSuccess: true, kind: 'entered' },
  })
  /** 記録された結果（時刻順） */
  const getOutcomes = () =>
    timeline
      .getState()
      .log.flatMap(({ at, intentId, outcome }) =>
        outcome ? [{ at, intentId, kind: outcome.kind }] : [],
      )

  return { clock, getOutcomes, timeline, unregister, world }
}

describe('時計を手で進めるシナリオ', () => {
  it.each([
    { name: '少しずつ進める', steps: Array<number>(50).fill(10) },
    { name: '一度に進める', steps: [500] },
  ])(
    '経路の途中の壁で進入を拒否され、残りの企図を取り下げる（$name）',
    ({ steps }) => {
      const { clock, getOutcomes, timeline, world } = setup([2])

      ;[1, 2, 3].forEach((x) => timeline.getState().add(move(x), 0))
      steps.forEach((ms) => clock.getState().advance(ms))

      expect(getOutcomes()).toEqual([
        { at: 100, intentId: 'move-1', kind: 'entered' },
        { at: 130, intentId: 'move-2', kind: 'blocked' },
      ])
      expect(world.x).toBe(1)
      expect(timeline.getState().timeline).toMatchObject({
        active: [],
        queued: [],
      })
    },
  )

  it('望まない結果でも、他の actor の順番待ちは残す', () => {
    const { clock, getOutcomes, timeline } = setup([1])
    /** 結果の処理を持たない mob の企図 */
    const wait = (id: string): Intent => ({
      actorId: 'mob',
      id,
      phases: [{ duration: 50, phase: 'execution' }],
    })

    timeline.getState().add(wait('w1'), 0)
    timeline.getState().add(wait('w2'), 0)
    timeline.getState().add(move(1), 0)
    clock.getState().advance(40)

    expect(getOutcomes()).toHaveLength(1)
    expect(timeline.getState().timeline.queued.map(({ id }) => id)).toEqual([
      'w2',
    ])
  })

  it('結果は発生する時点の状況で決まる', () => {
    const { clock, getOutcomes, timeline, world } = setup([])

    timeline.getState().add(move(1), 0)
    clock.getState().advance(50)
    world.walls.add(1)
    clock.getState().advance(50)

    expect(getOutcomes()).toEqual([
      { at: 100, intentId: 'move-1', kind: 'blocked' },
    ])
    expect(world.x).toBe(0)
  })

  it('結果の反映の中で足した企図も続けて進める', () => {
    const { clock, getOutcomes, timeline } = setup([])

    timeline.getState().registerResolver('move', {
      apply: (intent) => {
        if (intent.id === 'move-1') timeline.getState().add(move(2), 100)
      },
      resolve: () => ({ isSuccess: true, kind: 'entered' }),
    })
    timeline.getState().add(move(1), 0)
    clock.getState().advance(300)

    expect(getOutcomes()).toEqual([
      { at: 100, intentId: 'move-1', kind: 'entered' },
      { at: 200, intentId: 'move-2', kind: 'entered' },
    ])
  })

  it('結果の処理を外すと、所要時間どおりに終えて結果を残さない', () => {
    const { clock, getOutcomes, timeline, unregister } = setup([1])

    unregister()
    timeline.getState().add(move(1), 0)
    clock.getState().advance(100)

    expect(getOutcomes()).toEqual([])
    expect(timeline.getState().timeline.active).toEqual([])
  })
})
