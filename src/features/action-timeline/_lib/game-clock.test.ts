import { createGameClockStore } from './game-clock'

describe('createGameClockStore', () => {
  it('実時間 × 進行速度で時刻を進める', () => {
    const store = createGameClockStore()

    store.getState().advance(100)
    store.getState().setTimeScale(0.5)
    store.getState().advance(100)
    store.getState().setTimeScale(4)
    store.getState().advance(100)

    expect(store.getState().now).toBe(100 + 50 + 400)
  })

  it('進行速度 0 の間は時刻を止める', () => {
    const store = createGameClockStore()

    store.getState().setTimeScale(0)
    store.getState().advance(100)

    expect(store.getState().now).toBe(0)
  })

  it('reset で時刻を 0 へ戻し、進行速度は保つ', () => {
    const store = createGameClockStore()

    store.getState().setTimeScale(2)
    store.getState().advance(100)
    store.getState().reset()

    expect(store.getState()).toMatchObject({ now: 0, timeScale: 2 })
  })
})
