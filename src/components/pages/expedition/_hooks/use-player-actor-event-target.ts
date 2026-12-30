import { useActorsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actors'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'

/**
 * player bot と共有する EventTarget
 *
 * - actors store が actor ごとに持つもの（`eventTarget`）を player の actorId で引く
 * - bot への action（armToggle 等）の dispatch 先・walking 等の購読先にする
 */
export const usePlayerActorEventTarget = (): EventTarget =>
  useActorsStore((state) => state.actors[PLAYER_ACTOR_ID].eventTarget)
