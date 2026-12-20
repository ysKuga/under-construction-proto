import { describe, expect, it } from 'vitest'

import { Intent, TimelineState } from '../types'

import { addIntent, advanceTimeline } from './timeline'

/** 企図のない初期状態 */
const EMPTY: TimelineState = { active: [], now: 0 }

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

describe('advanceTimeline', () => {
  it('段階を所要時間どおりに進め、終えた企図を除く', () => {
    const { emitted, state } = advanceTimeline(
      addIntent(EMPTY, attack('a', 20)),
      100,
    )

    expect(emitted).toEqual([
      { at: 0, intentId: 'a', phase: 'intent' },
      { at: 20, intentId: 'a', phase: 'execution' },
      { at: 25, intentId: 'a', phase: 'resolution' },
    ])
    expect(state).toEqual({ active: [], now: 100 })
  })

  it('途中の時刻で止め、続きから進められる', () => {
    const first = advanceTimeline(addIntent(EMPTY, attack('a', 20)), 10)

    expect(first.emitted).toEqual([{ at: 0, intentId: 'a', phase: 'intent' }])
    expect(first.state.active[0]).toMatchObject({
      phaseEndsAt: 20,
      phaseIndex: 1,
    })

    const second = advanceTimeline(first.state, 20)

    expect(second.emitted).toEqual([
      { at: 20, intentId: 'a', phase: 'execution' },
    ])
  })

  it('複数の企図の遷移を時刻順に記録する（同時刻は追加順）', () => {
    const state = addIntent(addIntent(EMPTY, attack('a', 20)), attack('b', 15))
    const { emitted } = advanceTimeline(state, 20)

    expect(emitted).toEqual([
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

    expect(emitted.at(-1)).toEqual({
      at: 70,
      intentId: 'a',
      phase: 'execution',
    })
  })
})
