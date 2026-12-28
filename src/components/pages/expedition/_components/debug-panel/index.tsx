'use client'

import { Bug } from 'lucide-react'

import { Panel } from '@/components/ui/panel'

import { MoveTargetDisplayMode } from '../../_stores/display-settings/types'
import { FogMode } from '../../_stores/fog/types'

import { CameraControls } from './_components/camera-controls'
import { EnergySliders } from './_components/energy-sliders'
import { MotionSliders } from './_components/motion-sliders'
import { MoveTimingReadout } from './_components/move-timing-readout'
import { SpotStockRestoreButton } from './_components/spot-stock-restore-button'
import { TimeScaleSelect } from './_components/time-scale-select'
import { useDebugPanel } from './index.hooks'

/** 「初期表示」select の選択肢 */
const FOG_MODE_OPTIONS: readonly { label: string; value: FogMode }[] = [
  { label: 'すべて表示', value: 'all-visible' },
  { label: 'すべて非表示', value: 'all-hidden' },
  { label: '部分的に非表示', value: 'partial' },
]

/**
 * デバッグ要素（表示設定の切替・リセット・盤面生成・スポット残量の復元・進行速度・移動の終了時刻の比較・全マップ表示・縮尺・EN 調整・歩行モーション調整）
 *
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

  return (
    <Panel icon={Bug} id="debug" label="デバッグ">
      {/* スライダーは 1 行ずつ、他は横に並べて折り返す */}
      <div className="flex flex-wrap items-center gap-3">
        <label>
          初期表示{' '}
          <select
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
        <label>
          <input
            defaultChecked
            onChange={(event) => setShowVisited(event.target.checked)}
            type="checkbox"
          />{' '}
          到達済みマスを表示する
        </label>
        <label>
          <input
            checked={enableWalking}
            onChange={(event) => setEnableWalking(event.target.checked)}
            type="checkbox"
          />{' '}
          歩行モーション
        </label>
        <label>
          移動可能マス表示{' '}
          <select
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
        <button onClick={handleReset} type="button">
          リセット
        </button>
        <SpotStockRestoreButton />
        <label>
          seed{' '}
          <input
            defaultValue={seed}
            placeholder="既定"
            ref={seedInputRef}
            style={{ width: 80 }}
            type="number"
          />
        </label>
        <button onClick={handleGenerateClick} type="button">
          生成
        </button>
        <button onClick={handleRegenerateClick} type="button">
          再生成
        </button>
        <TimeScaleSelect />
        <MoveTimingReadout />
        <CameraControls />
        <EnergySliders />
        <MotionSliders />
      </div>
    </Panel>
  )
}
