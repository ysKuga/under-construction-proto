import { describe, expect, it, vi } from 'vitest'

import { Intent, OutcomeResolver } from '../types'

import { createTimelineStore } from './timeline-store'

/** 実行・事後の 2 段階を持つ企図 */
const move = (id: string): Intent => ({
  actorId: id,
  id,
  phases: [
    { duration: 100, phase: 'execution' },
    { duration: 50, phase: 'resolution' },
  ],
})

describe('createTimelineStore', () => {
  it('企図を追加時の時刻から始め、始めた・終えた段階を記録へ追記する', () => {
    const store = createTimelineStore()

    store.getState().add(move('a'), 30)
    store.getState().advance(130)
    store.getState().advance(180)

    expect(store.getState().log).toEqual([
      { at: 30, edge: 'start', intentId: 'a', phase: 'execution' },
      { at: 130, edge: 'end', intentId: 'a', phase: 'execution' },
      { at: 130, edge: 'start', intentId: 'a', phase: 'resolution' },
      { at: 180, edge: 'end', intentId: 'a', phase: 'resolution' },
    ])
    expect(store.getState().timeline.active).toEqual([])
  })

  it('段階の始まらず終わらない時刻へ進めても store を更新しない', () => {
    const store = createTimelineStore()
    /** store の更新の回数 */
    let updates = 0

    store.getState().add(move('a'), 0)
    store.subscribe(() => (updates += 1))
    store.getState().advance(50)
    store.getState().advance(99)

    expect(updates).toBe(0)
  })

  it('追加の前に、追加時の時刻までに終わる段階を終える', () => {
    const store = createTimelineStore()

    store.getState().add(move('a'), 0)
    store.getState().add({ ...move('b'), actorId: 'b' }, 120)

    expect(store.getState().log).toEqual([
      { at: 0, edge: 'start', intentId: 'a', phase: 'execution' },
      { at: 100, edge: 'end', intentId: 'a', phase: 'execution' },
      { at: 100, edge: 'start', intentId: 'a', phase: 'resolution' },
      { at: 120, edge: 'start', intentId: 'b', phase: 'execution' },
    ])
    expect(
      store.getState().timeline.active.map(({ intent, phaseEndsAt }) => ({
        id: intent.id,
        phaseEndsAt,
      })),
    ).toEqual([
      { id: 'a', phaseEndsAt: 150 },
      { id: 'b', phaseEndsAt: 220 },
    ])
  })

  it('最後の段階を終えた時に 1 回だけ、結果を渡して完了時の処理を呼ぶ', () => {
    const store = createTimelineStore()
    /** 完了時の処理 */
    const complete = vi.fn<NonNullable<OutcomeResolver['complete']>>()
    /** 完了時の処理を持つアクションの企図 */
    const intent: Intent = { ...move('a'), action: { kind: 'move' } }
    /** 実行の結果 */
    const outcome = { isSuccess: true, kind: 'entered' }

    store
      .getState()
      .registerResolver('move', { complete, resolve: () => outcome })
    store.getState().add(intent, 0)
    store.getState().advance(149)
    expect(complete).not.toHaveBeenCalled()

    store.getState().advance(200)
    expect(complete).toHaveBeenCalledExactlyOnceWith(intent, outcome)
  })

  it('結果が endsIntent なら、残りの段階を行わずに企図を終える', () => {
    const store = createTimelineStore()
    /** 完了時の処理 */
    const complete = vi.fn<NonNullable<OutcomeResolver['complete']>>()
    /** 進入できない企図 */
    const blocked: Intent = { ...move('a'), action: { kind: 'move' } }
    /** 実行の結果 */
    const outcome = { endsIntent: true, isSuccess: false, kind: 'blocked' }

    store
      .getState()
      .registerResolver('move', { complete, resolve: () => outcome })
    store.getState().add(blocked, 0)
    store.getState().advance(100)

    expect(store.getState().timeline.active).toEqual([])
    expect(complete).toHaveBeenCalledExactlyOnceWith(blocked, outcome)
  })

  it('望まない結果の企図は完了時の処理を呼び、取り下げた順番待ちでは呼ばない', () => {
    const store = createTimelineStore()
    /** 完了時の処理 */
    const complete = vi.fn<NonNullable<OutcomeResolver['complete']>>()
    /** 実行の結果 */
    const outcome = { isSuccess: false, kind: 'blocked' }
    /** 進入できない企図 */
    const blocked: Intent = { ...move('a'), action: { kind: 'move' } }

    store
      .getState()
      .registerResolver('move', { complete, resolve: () => outcome })
    store.getState().add(blocked, 0)
    store.getState().add({ ...blocked, id: 'a-2' }, 0)
    store.getState().advance(1000)

    expect(complete).toHaveBeenCalledExactlyOnceWith(blocked, outcome)
  })
})
