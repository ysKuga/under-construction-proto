import { describe, expect, it } from 'vitest'

import { Intent, TimelineState } from '../types'

import { addIntent, advanceTimeline } from './timeline'

/** 企図のない初期状態 */
const EMPTY: TimelineState = { active: [], now: 0, queued: [] }

/** 企図・実行・事後の 3 段階を持つ攻撃の企図 */
const attack = (id: string, execution: number): Intent => ({
  actorId: id,
  id,
  phases: [
    { duration: 0, phase: 'intent' },
    { duration: execution, phase: 'execution' },
    { duration: 5, phase: 'resolution' },
  ],
})

/** 実行の 1 段階を持つ移動の企図 */
const move = (id: string, actorId: string): Intent => ({
  action: { kind: 'move', to: { q: 0, r: Number(id.at(-1)) } },
  actorId,
  id,
  phases: [{ duration: 100, phase: 'execution' }],
})

describe('advanceTimeline', () => {
  it('段階を所要時間どおりに始め・終え、終えた企図を除く', () => {
    const { emitted, state } = advanceTimeline(
      addIntent(EMPTY, attack('a', 20)),
      100,
    )

    expect(emitted).toEqual([
      { at: 0, edge: 'start', intentId: 'a', phase: 'intent' },
      { at: 0, edge: 'end', intentId: 'a', phase: 'intent' },
      { at: 0, edge: 'start', intentId: 'a', phase: 'execution' },
      { at: 20, edge: 'end', intentId: 'a', phase: 'execution' },
      { at: 20, edge: 'start', intentId: 'a', phase: 'resolution' },
      { at: 25, edge: 'end', intentId: 'a', phase: 'resolution' },
    ])
    expect(state).toEqual({ active: [], now: 100, queued: [] })
  })

  it('途中の時刻で止め、続きから進められる', () => {
    const first = advanceTimeline(addIntent(EMPTY, attack('a', 20)), 10)

    expect(first.emitted.at(-1)).toEqual({
      at: 0,
      edge: 'start',
      intentId: 'a',
      phase: 'execution',
    })
    expect(first.state.active[0]).toMatchObject({
      phaseEndsAt: 20,
      phaseIndex: 1,
      phaseStarted: true,
    })

    const second = advanceTimeline(first.state, 20)

    expect(second.emitted).toEqual([
      { at: 20, edge: 'end', intentId: 'a', phase: 'execution' },
      { at: 20, edge: 'start', intentId: 'a', phase: 'resolution' },
    ])
  })

  it('複数の企図の段階の終了を時刻順に記録する（同時刻は追加順）', () => {
    const state = addIntent(addIntent(EMPTY, attack('a', 20)), attack('b', 15))
    const { emitted } = advanceTimeline(state, 20)

    expect(
      emitted
        .filter(({ edge }) => edge === 'end')
        .map(({ at, intentId, phase }) => ({ at, intentId, phase })),
    ).toEqual([
      { at: 0, intentId: 'a', phase: 'intent' },
      { at: 0, intentId: 'b', phase: 'intent' },
      { at: 15, intentId: 'b', phase: 'execution' },
      { at: 20, intentId: 'a', phase: 'execution' },
      { at: 20, intentId: 'b', phase: 'resolution' },
    ])
  })

  it('追加時刻から段階を始める', () => {
    const later = advanceTimeline(EMPTY, 50).state
    const { emitted } = advanceTimeline(addIntent(later, attack('a', 20)), 70)

    expect(emitted.at(0)).toEqual({
      at: 50,
      edge: 'start',
      intentId: 'a',
      phase: 'intent',
    })
    expect(emitted.at(-1)).toEqual({
      at: 70,
      edge: 'start',
      intentId: 'a',
      phase: 'resolution',
    })
  })
})

describe('actor ごとの列', () => {
  it('同じ actor の企図は順番待ちにし、前の企図の終了時刻から始める', () => {
    const state = [move('m1', 'p'), move('m2', 'p'), move('m3', 'p')].reduce(
      addIntent,
      EMPTY,
    )

    expect(state.active.map(({ intent }) => intent.id)).toEqual(['m1'])
    expect(state.queued.map(({ id }) => id)).toEqual(['m2', 'm3'])

    const { emitted } = advanceTimeline(state, 250)

    expect(emitted).toEqual([
      { at: 0, edge: 'start', intentId: 'm1', phase: 'execution' },
      { at: 100, edge: 'end', intentId: 'm1', phase: 'execution' },
      { at: 100, edge: 'start', intentId: 'm2', phase: 'execution' },
      { at: 200, edge: 'end', intentId: 'm2', phase: 'execution' },
      { at: 200, edge: 'start', intentId: 'm3', phase: 'execution' },
    ])
  })

  it('他の actor の企図は待たずに始める', () => {
    const state = [move('m1', 'p'), move('m2', 'mob')].reduce(addIntent, EMPTY)

    expect(state.active.map(({ intent }) => intent.id)).toEqual(['m1', 'm2'])
    expect(state.queued).toEqual([])
  })

  it('アクションの中身を進行中の企図に持ち続ける', () => {
    const { state } = advanceTimeline(addIntent(EMPTY, move('m1', 'p')), 50)

    expect(state.active[0].intent.action).toEqual({
      kind: 'move',
      to: { q: 0, r: 1 },
    })
  })
})
