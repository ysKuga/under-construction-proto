'use client'

import { Bug, Pin, PinOff, X } from 'lucide-react'

import { MoveTargetDisplayMode } from '../../_stores/display-settings/types'
import { FogMode } from '../../_stores/fog/types'

import { EnergySliders } from './_components/energy-sliders'
import { MotionSliders } from './_components/motion-sliders'
import { useDebugPanel } from './index.hooks'

/** ポップオーバーの id（呼び出しボタン・× の `popoverTarget` から参照） */
const POPOVER_ID = 'expedition-debug-panel'

/** 「初期表示」select の選択肢 */
const FOG_MODE_OPTIONS: readonly { label: string; value: FogMode }[] = [
  { label: 'すべて表示', value: 'all-visible' },
  { label: 'すべて非表示', value: 'all-hidden' },
  { label: '部分的に非表示', value: 'partial' },
]

/**
 * デバッグ要素（表示設定の切替・リセット・盤面生成・EN 調整・歩行モーション調整）
 *
 * - 本実装（`_contents/index.tsx`）には並べず、story で基本構成と組み合わせる
 * - 呼び出しボタンは CSS anchor positioning で選択肢パネルの呼び出しボタンの右隣へ寄せる
 * - ポップオーバーは `popover="manual"`（外側のクリックで閉じない。選択肢パネルを閉じないため）
 *   - 上端・左端: 呼び出しボタン。右端・下端: 画面端から 16px
 *   - 外枠は透明で範囲を埋め、中の枠を中身の高さにする（`max-h-full`、あふれたら縦スクロール）
 *   - 右上の × で閉じる（ピン留めも外す）。ピン留め中は Esc で閉じない
 * - 霧・歩行モーション・移動可能マス表示は各 store へ書き込み、stage content が購読する
 * - 盤面生成（issue #315）: seed 入力欄の値で「生成」、新しい seed をランダムに選んで「再生成」する。\
 *   生成で配下ごと再マウントされるため、入力欄は `defaultValue` で現在の seed を表示する
 */
export const DebugPanel = () => {
  const {
    displayMode,
    enableWalking,
    fogModeDefault,
    handleCloseClick,
    handleGenerateClick,
    handlePinClick,
    handleRegenerateClick,
    handleReset,
    pinned,
    popoverRef,
    seed,
    seedInputRef,
    setDisplayMode,
    setEnableWalking,
    setFogMode,
    setShowVisited,
  } = useDebugPanel()
  /** ピン留めボタンのアイコン（クリックで変更される先） */
  const PinIcon = pinned ? PinOff : Pin

  return (
    <>
      <button
        aria-label="デバッグ"
        className="absolute z-10 ml-1 rounded-full border border-gray-300 bg-white p-1.5 text-gray-600 [anchor-name:--expedition-debug-panel] [position-anchor:--expedition-choice-panel] [position-area:right] hover:bg-gray-100"
        popoverTarget={POPOVER_ID}
        title="デバッグ"
        type="button"
      >
        <Bug size={16} />
      </button>
      <div
        className="pointer-events-none m-0 size-auto overflow-visible border-0 bg-transparent p-0 [bottom:1rem] [left:anchor(left)] [position-anchor:--expedition-debug-panel] [right:1rem] [top:anchor(top)]"
        id={POPOVER_ID}
        popover="manual"
        ref={popoverRef}
      >
        <div className="pointer-events-auto relative max-h-full overflow-y-auto rounded border border-gray-300 bg-white p-3 pr-14 shadow">
          <div className="absolute right-2 top-2 flex">
            <button
              aria-label="ピン留め"
              aria-pressed={pinned}
              className="rounded p-1 text-gray-600 hover:bg-gray-100"
              onClick={handlePinClick}
              title={pinned ? 'ピン留めを外す' : 'ピン留めする'}
              type="button"
            >
              <PinIcon size={14} />
            </button>
            <button
              aria-label="デバッグを閉じる"
              className="rounded p-1 text-gray-600 hover:bg-gray-100"
              onClick={handleCloseClick}
              popoverTarget={POPOVER_ID}
              popoverTargetAction="hide"
              title="デバッグを閉じる"
              type="button"
            >
              <X size={14} />
            </button>
          </div>
          <div
            style={{
              alignItems: 'center',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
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
            <EnergySliders />
            <MotionSliders />
          </div>
        </div>
      </div>
    </>
  )
}
