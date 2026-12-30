import { createStore } from 'zustand/vanilla'

import { GOAL_REACHED_PHASES, PHASE_PERMISSIONS } from './constants'
import { GamePhase, GamePhaseState, GamePhaseStore } from './types'

/**
 * ゲームのフェーズの store を生成する
 *
 * @param initialPhase 初期のフェーズ（省略時は、開始時の演出を行わない `playing`）
 */
export const createGamePhaseStore = (
  initialPhase: GamePhase = 'playing',
): GamePhaseStore =>
  createStore<GamePhaseState>((set, get) => ({
    allows: (permission) => PHASE_PERMISSIONS[get().phase][permission],
    arriveAtGoal: () => {
      if (get().phase !== 'clearing') return

      set({ phase: 'cleared' })
    },
    isGoalReached: () =>
      GOAL_REACHED_PHASES.some((phase) => phase === get().phase),
    phase: initialPhase,
    reachGoal: () => {
      if (get().phase !== 'playing') return

      set({ phase: 'clearing' })
    },
    startPlaying: () => {
      if (get().phase !== 'starting') return

      set({ phase: 'playing' })
    },
  }))
