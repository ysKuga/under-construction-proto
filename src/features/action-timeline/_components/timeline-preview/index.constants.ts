import { ActionPhase, TimelineState } from '../../types'

/** 企図のない初期状態 */
export const EMPTY_TIMELINE: TimelineState = {
  active: [],
  now: 0,
  queued: [],
}

/** 段階ごとの横棒の色 */
export const PHASE_CLASS_NAME = {
  execution: 'bg-rose-300',
  intent: 'bg-slate-300',
  outcome: 'bg-amber-300',
  'pre-action': 'bg-sky-300',
  resolution: 'bg-emerald-300',
} as const satisfies Record<ActionPhase, string>
