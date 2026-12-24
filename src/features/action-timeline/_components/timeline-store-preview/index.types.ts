import { ActiveIntent, TimelineLogEntry } from '../../types'

export type UseTimelineStorePreviewReturn = {
  /** 進行中の企図 */
  active: ActiveIntent[]
  /** 企図を時計の現在時刻から始める */
  addIntent: () => void
  /** 始めた・終えた段階の記録 */
  log: TimelineLogEntry[]
}
