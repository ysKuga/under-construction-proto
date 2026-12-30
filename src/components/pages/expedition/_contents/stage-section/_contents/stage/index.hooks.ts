import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { useActorsStore } from '@/components/pages/expedition/_stores/actors'

import { useAdvanceFollowPathOnCellReach } from '../../../../_hooks/use-advance-follow-path-on-cell-reach'
import { usePreviewPath } from '../../../../_hooks/use-preview-path'
import { isPerforming } from '../../../../_lib/is-performing'
import { useDisplaySettingsStore } from '../../../../_stores/display-settings'
import { useFollowPathStore } from '../../../../_stores/follow-path'
import { FollowPathState } from '../../../../_stores/follow-path/types'
import { useGameClockStore } from '../../../../_stores/game-clock'
import { useGamePhaseStore } from '../../../../_stores/game-phase'
import { usePlayerActivityStore } from '../../../../_stores/player-activity'
import { useTimelineStore } from '../../../../_stores/timeline'
import { useWaypointFlowStore } from '../../../../_stores/waypoint-flow'
import { WaypointFlowStoreState } from '../../../../_stores/waypoint-flow/types'

import { useAddMoveIntent } from './_hooks/use-add-move-intent'
import { useArriveAtGoalOnCellReach } from './_hooks/use-arrive-at-goal-on-cell-reach'
import { useCanEnterCell } from './_hooks/use-can-enter-cell'
import { useCancelWaypointFlowOnEscape } from './_hooks/use-cancel-waypoint-flow-on-escape'
import { useCellClickEventListener } from './_hooks/use-cell-click-event-listener'
import { useClearWaypointFlowOnEnergyDepleted } from './_hooks/use-clear-waypoint-flow-on-energy-depleted'
import { useEffectRegisterMoveResolver } from './_hooks/use-effect-register-move-resolver'
import { useEffectRunEnergyActions } from './_hooks/use-effect-run-energy-actions'
import { useEnergySpotUseEventListener } from './_hooks/use-energy-spot-use-event-listener'
import { useHandleCellChange } from './_hooks/use-handle-cell-change'
import { useHandleFollowPathEnd } from './_hooks/use-handle-follow-path-end'
import { useHandleWaypointCellClick } from './_hooks/use-handle-waypoint-cell-click'
import { useMoveSituation } from './_hooks/use-move-situation'
import { useRecordHistoryOnEnergyDepleted } from './_hooks/use-record-history-on-energy-depleted'
import { useResetToCheckpointEventListener } from './_hooks/use-reset-to-checkpoint-event-listener'
import { useSetPlayerActivityOnMove } from './_hooks/use-set-player-activity-on-move'
import { useVisibilityNodeRegistrars } from './_hooks/use-visibility-node-registrars'
import { UseStageReturn } from './index.types'

type UseAutoMovingReturn = ReturnType<typeof useAutoMoving>
type UseWaypointFlowReturn = ReturnType<typeof useWaypointFlow>

/** 移動・歩行の動きの設定値を返す */
const useMotionSettings = (): Pick<
  UseStageReturn,
  | 'bodyBobHeight'
  | 'enableWalking'
  | 'legSwingAngle'
  | 'maxWalkCycleSec'
  | 'moveDurationMs'
  | 'timeScale'
> => {
  /** 歩行中の体の上下の最大持ち上げ量(world) */
  const bodyBobHeight = useDisplaySettingsStore((state) => state.bodyBobHeight)
  /** 歩行モーションの有無 */
  const enableWalking = useDisplaySettingsStore((state) => state.enableWalking)
  /** walking の脚振り角の振幅(rad) */
  const legSwingAngle = useDisplaySettingsStore((state) => state.legSwingAngle)
  /** walking の脚振り周期の上限(秒) */
  const maxWalkCycleSec = useDisplaySettingsStore(
    (state) => state.maxWalkCycleSec,
  )
  /** セル間移動アニメーションの所要時間(ms) */
  const moveDurationMs = useDisplaySettingsStore(
    (state) => state.moveDurationMs,
  )
  /** 時計の進む速さ（画面の移動・歩行を時計に従わせる） */
  const timeScale = useGameClockStore((state) => state.timeScale)

  return {
    bodyBobHeight,
    enableWalking,
    legSwingAngle,
    maxWalkCycleSec,
    moveDurationMs,
    timeScale,
  }
}

/** 経路の提示（目標・中継点）と中継点選択の状態を返す */
const useWaypointFlow = (): Pick<
  UseStageReturn,
  'waypoints' | 'waypointSelecting'
> &
  Pick<WaypointFlowStoreState, 'objectiveCell'> => {
  /** 直接移動できないセルのクリックで選んだ経路の目標セル（経路プレビュー中のみ） */
  const objectiveCell = useWaypointFlowStore((state) => state.objectiveCell)
  const waypoints = useWaypointFlowStore((state) => state.waypoints)
  /** 中継点選択モード中か */
  const waypointSelecting = useWaypointFlowStore(
    (state) => state.flowState === 'selecting',
  )

  return { objectiveCell, waypoints, waypointSelecting }
}

/**
 * 経路に沿った自動移動の状態を返す
 *
 * - 変化するのは自動移動の開始・終了時のみ。1 マスごとの進行（`followedCount`）は
 *   `PathPreviewLayer` が直接購読するため、ここでは購読しない
 */
const useAutoMoving = (): {
  /** 経路に沿った自動移動中か */
  isAutoMoving: boolean
} & Pick<FollowPathState, 'followingPath'> => {
  const followingPath = useFollowPathStore((state) => state.followingPath)
  /** 経路に沿った自動移動中か */
  const isAutoMoving = useFollowPathStore((state) => state.isFollowing())

  return { followingPath, isAutoMoving }
}

/** `HexStage` を操作可能にするかを返す */
const useInteractive = ({
  isAutoMoving,
  waypointSelecting,
}: Pick<UseAutoMovingReturn, 'isAutoMoving'> &
  Pick<UseWaypointFlowReturn, 'waypointSelecting'>): Pick<
  UseStageReturn,
  'interactive'
> => {
  /** ステージの操作を許可するフェーズか（ゴール後の終了状態では非対話化する） */
  const operateStageAllowed = useGamePhaseStore((state) =>
    state.allows('operateStage'),
  )
  /** 演出の最中か（`HexStage` を非対話化する） */
  const performing = useTimelineStore((state) => isPerforming(state.timeline))
  /** EN スポットで補給中か（`HexStage` を非対話化する） */
  const isCharging = usePlayerActivityStore(
    (state) => state.activity === 'charging',
  )

  /** `HexStage` を操作可能にするか */
  const interactive =
    operateStageAllowed &&
    !performing &&
    !waypointSelecting &&
    !isAutoMoving &&
    !isCharging

  return { interactive }
}

/** 目標マーカーを置くセルを返す（自動移動中は固定した経路の終点） */
const getObjectiveMarkerCell = ({
  followingPath,
  isAutoMoving,
  objectiveCell,
}: Pick<UseWaypointFlowReturn, 'objectiveCell'> &
  UseAutoMovingReturn): UseStageReturn['objectiveMarkerCell'] =>
  isAutoMoving ? followingPath.at(-1) : objectiveCell

/** player の移動の企図・結果の処理と、EN 切れの処理を結び付ける */
const useEffectPlayerMove = (): void => {
  const moveSituation = useMoveSituation()
  const addMoveIntent = useAddMoveIntent(moveSituation)
  const handleCellChange = useHandleCellChange()
  const handleFollowPathEnd = useHandleFollowPathEnd()

  useEffectRunEnergyActions(moveSituation)
  useEffectRegisterMoveResolver(
    moveSituation,
    handleCellChange,
    handleFollowPathEnd,
  )
  useCellClickEventListener(addMoveIntent)
}

/** ステージ（`HexStage` + 各レイヤー）の表示値・操作をまとめる */
export const useStage = (): UseStageReturn => {
  const currentCell = useActorsStore(
    (state) => state.actors[PLAYER_ACTOR_ID].cell,
  )
  const displayMode = useDisplaySettingsStore((state) => state.displayMode)
  const hexStageHandleRef = useHexStageHandleRef()
  const previewPath = usePreviewPath()
  const { canEnterCellPerceived } = useCanEnterCell()
  const handleWaypointCellClick = useHandleWaypointCellClick()
  const motionSettings = useMotionSettings()
  const visibilityNodeRegistrars = useVisibilityNodeRegistrars()
  const { objectiveCell, waypoints, waypointSelecting } = useWaypointFlow()
  const { followingPath, isAutoMoving } = useAutoMoving()
  const { interactive } = useInteractive({ isAutoMoving, waypointSelecting })

  const objectiveMarkerCell = getObjectiveMarkerCell({
    followingPath,
    isAutoMoving,
    objectiveCell,
  })

  // useEffect・event の購読のみ（戻り値なし）
  useEffectPlayerMove()
  useCancelWaypointFlowOnEscape()
  useClearWaypointFlowOnEnergyDepleted()
  useRecordHistoryOnEnergyDepleted()
  useResetToCheckpointEventListener()
  useSetPlayerActivityOnMove()
  useEnergySpotUseEventListener()

  // 経路プレビューの点は、bot がマスの中心に着いた時点で消す（進行の記録を到達時に行う）
  useAdvanceFollowPathOnCellReach(PLAYER_ACTOR_ID)
  useArriveAtGoalOnCellReach(PLAYER_ACTOR_ID)

  return {
    ...motionSettings,
    ...visibilityNodeRegistrars,
    canEnterCellPerceived,
    currentCell,
    displayMode,
    handleWaypointCellClick,
    hexStageHandleRef,
    interactive,
    objectiveMarkerCell,
    previewPath,
    waypoints,
    waypointSelecting,
  }
}
