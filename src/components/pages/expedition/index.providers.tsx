'use client'

import { PropsWithChildren } from 'react'

import { EnergyStoreProvider } from '@/components/pages/expedition/_stores/energy'
import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { HexStageHandleProvider } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { HexStageEventProvider } from '@/components/pages/expedition/_stage-components/hex-stage/_events'
import { ActorElementsStoreProvider } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements'
import { ActorsStoreProvider } from '@/components/pages/expedition/_stores/actors'
import { PanelsStoreProvider } from '@/components/ui/panel'

import { ExpeditionChoices } from './_choices'
import { ResetProvider } from './_contexts/reset'
import { useStageLayout } from './_contexts/stage-layout'
import { StageSeedProvider } from './_contexts/stage-seed'
import { VisibilityRegistryProvider } from './_contexts/visibility-registry'
import { ExpeditionEventProvider } from './_events'
import { createInitialItems } from './_lib/create-initial-items'
import { ExpeditionPerformances } from './_performances'
import { CarriedItemStoreProvider } from './_stores/carried-items'
import { ChoicesStoreProvider } from './_stores/choices'
import { DisplaySettingsStoreProvider } from './_stores/display-settings'
import { EnergySettingsStoreProvider } from './_stores/energy-settings'
import { FogStoreProvider } from './_stores/fog'
import { FollowPathStoreProvider } from './_stores/follow-path'
import { GameClockStoreProvider } from './_stores/game-clock'
import { GamePhaseStoreProvider } from './_stores/game-phase'
import { ItemStoreProvider } from './_stores/items'
import { MoveHistoryStoreProvider } from './_stores/move-history'
import { PlayerActivityStoreProvider } from './_stores/player-activity'
import { TimelineStoreProvider } from './_stores/timeline'
import { WaypointFlowStoreProvider } from './_stores/waypoint-flow'
import { ExpeditionProps } from './index.types'

type ExpeditionProvidersProps = PropsWithChildren<ExpeditionProps>

/**
 * expedition のページ全体で共有する Provider（store・event・context）をまとめてネストする
 *
 * - 並び順の制約（それ以外の Provider 間に依存はない）
 *   - `ExpeditionEventProvider` は `EnergyStoreProvider` の内側に置く\
 *     （EN 判定の listener が energy store を参照するため）
 *   - `ExpeditionEventProvider` は `CarriedItemStoreProvider` の内側に置く\
 *     （携行アイテム使用の listener が携行 store を参照するため）
 *   - `ExpeditionEventProvider` は `PlayerActivityStoreProvider` の内側に置く\
 *     （EN スポットで補給中の操作を拒否する listener が行為 store を参照するため）
 *   - `TimelineStoreProvider` は `GameClockStoreProvider` の内側に置く\
 *     （時計の時刻でタイムラインを進めるため）
 *   - `VisibilityRegistryProvider` は `FogStoreProvider` の内側に置く\
 *     （fog store を購読するため）
 *   - `FogStoreProvider` は `StageLayoutProvider` の内側に置く\
 *     （霧セル・視界の初期中心を盤面配置から決めるため）
 *   - `ExpeditionChoices` は最も内側（`ChoicesStoreProvider`・`GameClockStoreProvider`・`TimelineStoreProvider` の内側）に置く\
 *     （選択肢の処理が中継点フロー・ステージの handle 等の Provider を参照するため）
 *   - `ExpeditionPerformances` は `ActorElementsStoreProvider`・`HexStageHandleProvider`・`TimelineStoreProvider` の内側に置く\
 *     （演出が actor の DOM・ステージの handle・時計・タイムラインを参照するため）
 * - 盤面生成（issue #315）: 最外の `StageSeedProvider`（`_contexts/stage-seed`）が
 *   seed から盤面配置を生成して `StageLayoutProvider` で配り、seed 変更時は配下を丸ごと再マウントする
 * - リセット（境界値テスト用、issue #181。EN 切れ時のチェックポイントへのリセットも同じ、issue #315）: `StageSeedProvider` 直下の `ResetProvider`（`_contexts/reset`）が
 *   配下の Provider 群（position 含む）へ `key` を付け、`reset` で丸ごと再マウントする
 *   （proto-01 と同じ方式）。表示設定・霧のモード含め全 store が初期状態へ戻る。seed は保持されるため盤面は同じ配置
 * - 手数の履歴（issue #315）: `MoveHistoryStoreProvider` は `ResetProvider` の外側に置き、リセットをまたいで通算する。
 *   アイテム使用の listener が履歴へ記録するため、`ExpeditionEventProvider` の外側にもなる。
 *   `StageSeedProvider` の内側のため、seed 変更時は破棄される
 * - `VisibilityRegistryProvider` は未到達マスを非表示にするための Provider（proto-02
 *   の hex 版）。霧の状態・可視判定は `FogStoreProvider`（`_stores/fog`）が持ち、
 *   registry は DOM の登録・反映のみを担う。可視判定は霧セルについて「視界（現在地
 *   基準の6近傍）」または「到達済み表示ONかつ到達済みセル」（`setShowVisited` で
 *   切替可能、既定 ON）。`HexStage`（hex タイルの表示/非表示）・`GoalMarkerLayer`
 *   （旗の表示/非表示）から読めるよう `HexStage` の外側に置く
 * - `ActorsStoreProvider`（hex 版、zustand store）は actorId ごとの情報（現在セル・今のアクション等）を
 *   保持する Provider。`HexStage` の外側に置く（issue #181 PR-A。tick 駆動実行の
 *   追加に備え、外部からクリックを介さず actor を動かせるようにするため）。
 *   player・mob を区別せず一元管理する（issue #215）
 * - `ActorElementsStoreProvider` は actorId ごとの表示に使う DOM を保持する Provider。
 *   吹き出し・旗を注入する側から読めるよう `HexStage` の外側に置く
 */
export const ExpeditionProviders = (props: ExpeditionProvidersProps) => {
  const { children, initialFogMode, initialSeed } = props

  return (
    <StageSeedProvider initialSeed={initialSeed}>
      <MoveHistoryStoreProvider>
        <ResetProvider>
          <StageProviders initialFogMode={initialFogMode}>
            {children}
          </StageProviders>
        </ResetProvider>
      </MoveHistoryStoreProvider>
    </StageSeedProvider>
  )
}

/**
 * 盤面配置に依存する Provider 群（store・event・context）
 *
 * - アイテム・開始位置の初期値を `useStageLayout` の盤面配置から組み立てる
 */
const StageProviders = (props: ExpeditionProvidersProps) => {
  const { children, initialFogMode = 'all-hidden' } = props
  const stageLayout = useStageLayout()

  return (
    <EnergyStoreProvider>
      <CarriedItemStoreProvider>
        <PlayerActivityStoreProvider>
          <ExpeditionEventProvider>
            <ItemStoreProvider initialItems={createInitialItems(stageLayout)}>
              <ActorsStoreProvider
                initialActors={{
                  [PLAYER_ACTOR_ID]: stageLayout.start,
                }}
              >
                <ActorElementsStoreProvider>
                  <HexStageEventProvider>
                    <FogStoreProvider initialMode={initialFogMode}>
                      <VisibilityRegistryProvider>
                        <FollowPathStoreProvider>
                          <WaypointFlowStoreProvider>
                            <DisplaySettingsStoreProvider>
                              <EnergySettingsStoreProvider>
                                <GamePhaseStoreProvider>
                                  <HexStageHandleProvider>
                                    <ChoicesStoreProvider>
                                      <GameClockStoreProvider>
                                        <TimelineStoreProvider>
                                          <PanelsStoreProvider>
                                            <ExpeditionChoices />
                                            <ExpeditionPerformances />
                                            {children}
                                          </PanelsStoreProvider>
                                        </TimelineStoreProvider>
                                      </GameClockStoreProvider>
                                    </ChoicesStoreProvider>
                                  </HexStageHandleProvider>
                                </GamePhaseStoreProvider>
                              </EnergySettingsStoreProvider>
                            </DisplaySettingsStoreProvider>
                          </WaypointFlowStoreProvider>
                        </FollowPathStoreProvider>
                      </VisibilityRegistryProvider>
                    </FogStoreProvider>
                  </HexStageEventProvider>
                </ActorElementsStoreProvider>
              </ActorsStoreProvider>
            </ItemStoreProvider>
          </ExpeditionEventProvider>
        </PlayerActivityStoreProvider>
      </CarriedItemStoreProvider>
    </EnergyStoreProvider>
  )
}
