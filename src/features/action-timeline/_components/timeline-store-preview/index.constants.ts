import { Intent } from '../../types'

/** 追加する企図の段階と所要時間（ゲーム内の ms） */
export const PREVIEW_PHASES: Intent['phases'] = [
  { duration: 500, phase: 'pre-action' },
  { duration: 1000, phase: 'execution' },
  { duration: 500, phase: 'resolution' },
]
