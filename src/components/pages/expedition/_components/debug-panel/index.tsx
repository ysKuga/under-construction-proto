'use client'

import { Bug } from 'lucide-react'
import { useId } from 'react'

import { Panel } from '@/components/ui/panel'
import { term } from '@/features/term-registry'
import { cn } from '@/utils/cn'

import { MoveTargetDisplayMode } from '../../_stores/display-settings/types'
import { FogMode } from '../../_stores/fog/types'

import { CameraControls } from './_components/camera-controls'
import { DebugGroup } from './_components/debug-group'
import { EnergySliders } from './_components/energy-sliders'
import { GoalButton } from './_components/goal-button'
import { MotionSliders } from './_components/motion-sliders'
import { MoveTimingReadout } from './_components/move-timing-readout'
import { SpotStockRestoreButton } from './_components/spot-stock-restore-button'
import { TimeScaleSelect } from './_components/time-scale-select'
import {
  DEBUG_CHECKBOX_LABEL_CLASS_NAME,
  DEBUG_CONTROL_CLASS_NAME,
  DEBUG_ROW_CLASS_NAME,
} from './index.constants'
import { useDebugPanel } from './index.hooks'

/** 「初期表示」select の選択肢 */
const FOG_MODE_OPTIONS: readonly { label: string; value: FogMode }[] = [
  { label: 'すべて表示', value: 'all-visible' },
  { label: 'すべて非表示', value: 'all-hidden' },
  { label: '部分的に非表示', value: 'partial' },
]

/**
 * デバッグ要素
 *
 * - 見出し付きのグループ（盤面・カメラ・EN・動き）へ分けて並べる
 * - 本実装（`_contents/index.tsx`）には並べず、story で基本構成と組み合わせる
 * - 共通の部品 `Panel` へ入れ、設定・選択肢のパネルと同じアイコンの列へ並べる
 * - 霧・歩行モーション・移動可能マス表示は各 store へ書き込み、stage content が購読する
 * - 盤面生成（issue #315）: seed 入力欄の値で「生成」、新しい seed をランダムに選んで「再生成」する。\
 *   生成で配下ごと再マウントされるため、入力欄は `defaultValue` で現在の seed を表示する
 */
export const DebugPanel = () => {
  const {
    displayMode,
    enableWalking,
    fogModeDefault,
    handleGenerateClick,
    handleRegenerateClick,
    handleReset,
    seed,
    seedInputRef,
    setDisplayMode,
    setEnableWalking,
    setFogMode,
    setShowVisited,
  } = useDebugPanel()
  /** seed 入力欄の id（見出しの `htmlFor` から参照） */
  const seedInputId = useId()

  return (
    <Panel icon={Bug} id="debug" label="デバッグ">
      <DebugGroup title="盤面">
        <label className={DEBUG_ROW_CLASS_NAME}>
          初期表示
          <select
            className={DEBUG_CONTROL_CLASS_NAME}
            defaultValue={fogModeDefault}
            onChange={(event) => setFogMode(event.target.value as FogMode)}
          >
            {FOG_MODE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className={DEBUG_ROW_CLASS_NAME}>
          移動可能マス表示
          <select
            className={DEBUG_CONTROL_CLASS_NAME}
            onChange={(event) =>
              setDisplayMode(event.target.value as MoveTargetDisplayMode)
            }
            value={displayMode}
          >
            <option value="scatter">散開</option>
            <option value="instant">即時</option>
            <option value="fade">フェード</option>
          </select>
        </label>
        <div className={DEBUG_ROW_CLASS_NAME}>
          <label htmlFor={seedInputId}>seed</label>
          <div className="flex flex-wrap gap-1">
            <input
              className={cn(DEBUG_CONTROL_CLASS_NAME, 'w-20')}
              defaultValue={seed}
              id={seedInputId}
              placeholder="既定"
              ref={seedInputRef}
              type="number"
            />
            <button
              className={DEBUG_CONTROL_CLASS_NAME}
              onClick={handleGenerateClick}
              type="button"
            >
              生成
            </button>
            <button
              className={DEBUG_CONTROL_CLASS_NAME}
              onClick={handleRegenerateClick}
              type="button"
            >
              再生成
            </button>
          </div>
        </div>
        <label className={DEBUG_CHECKBOX_LABEL_CLASS_NAME}>
          <input
            defaultChecked
            onChange={(event) => setShowVisited(event.target.checked)}
            type="checkbox"
          />
          到達済みマスを表示する
        </label>
        <button
          className={DEBUG_CONTROL_CLASS_NAME}
          onClick={handleReset}
          type="button"
        >
          リセット
        </button>
        <GoalButton />
      </DebugGroup>
      <DebugGroup title="カメラ">
        <CameraControls />
      </DebugGroup>
      <DebugGroup title={term.energy.abbreviation}>
        <EnergySliders />
        <SpotStockRestoreButton />
      </DebugGroup>
      <DebugGroup title="動き">
        <TimeScaleSelect />
        <label className={DEBUG_CHECKBOX_LABEL_CLASS_NAME}>
          <input
            checked={enableWalking}
            onChange={(event) => setEnableWalking(event.target.checked)}
            type="checkbox"
          />
          歩行モーション
        </label>
        <MotionSliders />
        <MoveTimingReadout />
      </DebugGroup>
    </Panel>
  )
}
