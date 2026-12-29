import { TimelineState } from '@/features/action-timeline/types'

/** 演出の企図のアクションの種類 */
export const PERFORMANCE_KIND = 'performance'

/**
 * 演出の最中か
 *
 * - どの actor のどの演出でも、最中はステージの操作を止める
 *
 * @param state タイムラインの状態
 */
export const isPerforming = ({ active }: TimelineState): boolean =>
  active.some(({ intent }) => intent.action?.kind === PERFORMANCE_KIND)
