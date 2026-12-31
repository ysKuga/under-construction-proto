import {
  armToggleAction,
  bodyBobbingAction,
  energyOutAction,
  faceAction,
  walkingAction,
  walkingResetAction,
} from '@/components/theater/figure/box-bot'

import { ARMS_UP_DELTA } from '../../../../../../_performances/drop/constants'

/**
 * 独立 bot が受け付け、ステージ上の bot から同期する action
 *
 * - face（向き）は含めない。同期の有無を切り替えるため `useRelayFacing` で別途中継する
 * - energyOut はステージ上の `Actor` が今のアクションに合わせて dispatch するため、
 *   独立 bot も同じ時機に演出する
 * - armToggle はゴール到達時の両手上げ（issue #137）。`energyOut` より後に置き、腕の持ち上げ角を後勝ちで書く
 */
export const STANDALONE_BOT_RELAYED_ACTIONS = [
  walkingAction,
  walkingResetAction,
  energyOutAction,
  armToggleAction,
]

/**
 * 独立 bot の `actions`
 *
 * - 中継対象に加え、dispatch 不要で walking に連動する bodyBobbing を含める（中継はしない）
 * - face は向き同期オプション(`useRelayFacing`)の dispatch 先として含める
 */
export const STANDALONE_BOT_ACTIONS = [
  ...STANDALONE_BOT_RELAYED_ACTIONS,
  bodyBobbingAction,
  faceAction,
]

/**
 * action 設定の上書き
 *
 * - 登場時の落下の間、腕を上げておく。落ち始める前から見えているため、表示した時から上げる
 *   - 着地で下げる指示は、ステージ上の bot から中継される
 * - EN 切れ時に接地影を 2 倍にする(状態表示のみ。ステージ上の bot は等倍のまま)
 */
export const STANDALONE_BOT_ACTION_CONFIG = {
  armToggle: { initialUp: true, upDelta: ARMS_UP_DELTA },
  energyOut: { shadowScale: 2.2 },
}
