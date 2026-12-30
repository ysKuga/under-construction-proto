import { useExpeditionEventListener } from '../../../_events'
import { useGamePhaseStoreApi } from '../../../_stores/game-phase'
import { usePlayerActivityStoreApi } from '../../../_stores/player-activity'
import { useTimelineStoreApi } from '../../../_stores/timeline'

/**
 * bot を持ち上げる操作を、bot が止まっていて操作できる時以外は拒否する
 *
 * - 拒否する時
 *   - 操作を許可しないフェーズ（開始時の演出中・ゴール後）
 *   - 移動中・EN スポットで補給中
 *   - 企図（移動・演出・EN 切れ）が進行中または順番待ち
 */
export const useLiftGuardEventListener = (): void => {
  const gamePhaseStoreApi = useGamePhaseStoreApi()
  const playerActivityStoreApi = usePlayerActivityStoreApi()
  const timelineStoreApi = useTimelineStoreApi()

  useExpeditionEventListener('Expedition-lift-bot', (event) => {
    const { active, queued } = timelineStoreApi.getState().timeline
    /** bot が止まっていて、操作できるか */
    const isLiftable =
      gamePhaseStoreApi.getState().allows('operateStage') &&
      playerActivityStoreApi.getState().activity === 'idle' &&
      active.length === 0 &&
      queued.length === 0

    // 動いている・操作できない: 拒否する
    if (!isLiftable) event.preventDefault()
  })
}
