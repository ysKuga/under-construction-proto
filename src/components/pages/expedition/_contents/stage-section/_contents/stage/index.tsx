'use client'

import { HexStage } from '@/components/pages/expedition/_stage-components/hex-stage'
import { PanelArea } from '@/components/ui/panel'
import { cn } from '@/utils/cn'

import { BorderLayer } from '../../../../_layers/border-layer'
import { GoalMarkerLayer } from '../../../../_layers/goal-marker-layer'
import { ItemLayer } from '../../../../_layers/item-layer'
import { MoveTargetLayer } from '../../../../_layers/move-target-layer'
import { ObjectiveMarkerLayer } from '../../../../_layers/objective-marker-layer'
import { ObstacleLayer } from '../../../../_layers/obstacle-layer'
import { OneWayLayer } from '../../../../_layers/one-way-layer'
import { PathPreviewLayer } from '../../../../_layers/path-preview-layer'
import { WaypointSelectLayer } from '../../../../_layers/waypoint-select-layer'
import {
  BOT_SIZE,
  GRID,
  HEX_SIZE,
  INITIAL_TILT_DEG,
} from '../../../../constants'

import { ChoicePanelContent } from './_components/choice-panel'
import { LookAround } from './_components/look-around'
import { SituationNotice } from './_components/situation-notice'
import { StageSettings } from './_components/stage-settings'
import { useStage } from './index.hooks'

/**
 * ステージ（`HexStage` + expedition 固有のレイヤー群）
 *
 * - 移動の判定・位置の更新は GM の結果の処理が行う（`useEffectRegisterMoveResolver`）。
 *   `HexStage` は actors store の位置を描く。画面の移動・歩行は時計の `timeScale` に従う
 * - セルのクリック（`HexStage-cell-click`）は `useCellClickEventListener` が移動・目標設定・選択肢パネルの開閉へ振り分ける。
 *   直接移動できないセルのクリックで経路を求め `PathPreviewLayer` へ表示する（issue #137/#226）
 * - 中継点選択モード中は `HexStage` を非対話化し、`WaypointSelectLayer` がセルクリックを
 *   拾って中継点を設置/除去する（通常モードのクリックとは完全に別イベント）
 * - 各レイヤーの DOM は visibility registry へ登録し、未到達マスを非表示にする
 * - 床の左下（`belowFloor`）へパネルのアイコンの列（`PanelArea`）を重ねる
 * - 目的・EN 切れ・ゴールの帯（`SituationNotice`）を、アイコンの列のすぐ上へ重ねる
 * - 見回す UI（`LookAround`）の矢印を、表示領域の端へ重ねる
 */
export const Stage = () => {
  const {
    bodyBobHeight,
    canEnterCellPerceived,
    currentCell,
    displayMode,
    enableWalking,
    handleWaypointCellClick,
    interactive,
    legSwingAngle,
    maxWalkCycleSec,
    moveDurationMs,
    objectiveMarkerCell,
    previewPath,
    registerFloorVisibilityNode,
    registerMarkerVisibilityNode,
    registerWaypointVisibilityNode,
    hexStageHandleRef,
    timeScale,
    waypoints,
    waypointSelecting,
  } = useStage()

  return (
    // 床(scene)の幅へ合わせる。見回す矢印・お知らせの帯の位置の基準にする
    <div className="relative w-min [anchor-name:--expedition-stage]">
      <HexStage
        belowFloor={
          // パネルのアイコンの列を床の左下へ重ねる（パネルを bot の状態表示の z-10 より手前に出す）
          <div className="relative">
            <div
              className={cn(
                // 共通（配置）: 床の左下
                'absolute bottom-full left-0 z-20',
                // 共通（パネル）: 右の上限をステージの段の右端にする
                '[--panel-right-limit:anchor(--expedition-stage-section_right,0px)]',
              )}
            >
              <PanelArea />
              <StageSettings />
              <ChoicePanelContent />
            </div>
          </div>
        }
        bodyBobHeight={bodyBobHeight}
        botSize={BOT_SIZE}
        cols={GRID.cols}
        enableWalking={enableWalking}
        hexSize={HEX_SIZE}
        initialTiltDeg={INITIAL_TILT_DEG}
        interactive={interactive}
        legSwingAngle={legSwingAngle}
        maxWalkCycleSec={maxWalkCycleSec}
        moveDurationMs={moveDurationMs}
        ref={hexStageHandleRef}
        registerCellVisibilityNode={registerFloorVisibilityNode}
        rows={GRID.rows}
        timeScale={timeScale}
      >
        <BorderLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          registerVisibilityNode={registerMarkerVisibilityNode}
          rows={GRID.rows}
        />
        <GoalMarkerLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          registerVisibilityNode={registerMarkerVisibilityNode}
          rows={GRID.rows}
        />
        <ObstacleLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          registerVisibilityNode={registerMarkerVisibilityNode}
          rows={GRID.rows}
        />
        <OneWayLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          registerVisibilityNode={registerMarkerVisibilityNode}
          rows={GRID.rows}
        />
        <ItemLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          registerVisibilityNode={registerMarkerVisibilityNode}
          rows={GRID.rows}
        />
        <MoveTargetLayer
          canEnterCell={canEnterCellPerceived}
          cols={GRID.cols}
          currentCell={currentCell}
          hexSize={HEX_SIZE}
          mode={displayMode}
          rows={GRID.rows}
        />
        <PathPreviewLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          path={previewPath}
          rows={GRID.rows}
        />
        <ObjectiveMarkerLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          objectiveCell={objectiveMarkerCell}
          rows={GRID.rows}
        />
        <WaypointSelectLayer
          cols={GRID.cols}
          hexSize={HEX_SIZE}
          onCellClick={handleWaypointCellClick}
          registerVisibilityNode={registerWaypointVisibilityNode}
          rows={GRID.rows}
          visible={waypointSelecting}
          waypoints={waypoints}
        />
      </HexStage>
      <SituationNotice />
      <LookAround />
    </div>
  )
}
