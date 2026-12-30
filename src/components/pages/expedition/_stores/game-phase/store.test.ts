import { createGamePhaseStore } from './store'

describe('createGamePhaseStore', () => {
  it('playing → clearing → cleared の順に進む', () => {
    const store = createGamePhaseStore()

    expect(store.getState().phase).toBe('playing')

    store.getState().reachGoal()

    expect(store.getState().phase).toBe('clearing')

    store.getState().arriveAtGoal()

    expect(store.getState().phase).toBe('cleared')
  })

  it('starting から始めると、開始時の演出を終えるまで操作を許可しない', () => {
    const store = createGamePhaseStore('starting')

    expect(store.getState().allows('operateStage')).toBe(false)

    store.getState().startPlaying()

    expect(store.getState().phase).toBe('playing')
    expect(store.getState().allows('operateStage')).toBe(true)
  })

  it('ゴールへ進入した後のみ、到達済みとする', () => {
    const store = createGamePhaseStore('starting')
    const { arriveAtGoal, isGoalReached, reachGoal, startPlaying } =
      store.getState()

    expect(isGoalReached()).toBe(false)

    startPlaying()
    expect(isGoalReached()).toBe(false)

    reachGoal()
    expect(isGoalReached()).toBe(true)

    arriveAtGoal()
    expect(isGoalReached()).toBe(true)
  })

  it('ゴール後に startPlaying を呼んでも playing へ戻らない', () => {
    const store = createGamePhaseStore()

    store.getState().reachGoal()
    store.getState().startPlaying()

    expect(store.getState().phase).toBe('clearing')
  })

  it('playing のままゴール中心へ着いても cleared へ進まない', () => {
    const store = createGamePhaseStore()

    store.getState().arriveAtGoal()

    expect(store.getState().phase).toBe('playing')
  })

  it('cleared でゴールへ再進入しても戻らない', () => {
    const store = createGamePhaseStore()

    store.getState().reachGoal()
    store.getState().arriveAtGoal()
    store.getState().reachGoal()

    expect(store.getState().phase).toBe('cleared')
  })

  it('allows は現在のフェーズの許可を返す', () => {
    const store = createGamePhaseStore()

    expect(store.getState().allows('enterCell')).toBe(true)

    store.getState().reachGoal()

    expect(store.getState().allows('enterCell')).toBe(false)
  })
})
