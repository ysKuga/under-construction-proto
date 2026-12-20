import { createStore } from 'zustand/vanilla'

import { GameClockState, GameClockStore } from '../types'

/**
 * ゲーム内の時計の store を生成する
 *
 * - 時刻は実時間 × 進行速度で進む
 */
export const createGameClockStore = (): GameClockStore =>
  createStore<GameClockState>((set) => ({
    advance: (realDeltaMs) => {
      set((state) => ({ now: state.now + realDeltaMs * state.timeScale }))
    },
    now: 0,
    reset: () => {
      set({ now: 0 })
    },
    setTimeScale: (timeScale) => {
      set({ timeScale })
    },
    timeScale: 1,
  }))
