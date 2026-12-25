'use client'

import { Bug, Pin, PinOff, X } from 'lucide-react'
import { useId } from 'react'

import { cn } from '@/utils/cn'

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
 * - 呼び出しボタンは CSS anchor positioning で選択肢パネルの呼び出しボタンの右隣へ寄せる
 * - ポップオーバーは `popover="manual"`（外側のクリックで閉じない。選択肢パネルを閉じないため）
 *   - 上端・左端: 呼び出しボタン。右端: ステージの段（手数の履歴等）の右端。下端: 画面端から 16px
 *   - 外枠は透明で範囲を埋め、中の枠を中身の高さにする（`max-h-full`、あふれたら縦スクロール）
 *   - 右上の × で閉じる。ピン留め・× は float で右上へ置き、中身の最初の行を回り込ませる（× の下に余白を作らないため）
 *   - Esc で閉じる。ピン留め（× の左）中は閉じない。閉じるとピン留めも外れる（`useEffectCloseOnEscape`）
 *   - 開閉・ピン留めは DOM 側（Popover API・checkbox）で持ち、再レンダリングしない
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
    pinInputRef,
    popoverRef,
    seed,
    seedInputRef,
    setDisplayMode,
    setEnableWalking,
    setFogMode,
    setShowVisited,
  } = useDebugPanel()
  /** ポップオーバーの id（呼び出しボタン・× の `popoverTarget` から参照） */
  const popoverId = useId()

  return (
    <>
      <button
        aria-label="デバッグ"
        className={cn(
          // 共通（見た目）: 丸いアイコンボタン
          'rounded-full border border-gray-300 bg-white p-1.5 text-gray-600',
          // 共通（配置）: 選択肢パネルの呼び出しボタンの右隣
          'absolute z-10 ml-1 [position-anchor:--expedition-choice-panel] [position-area:right]',
          // 共通（anchor）: ポップオーバーの位置の基準
          '[anchor-name:--expedition-debug-panel]',
          // hover: 背景を薄い灰色に
          'hover:bg-gray-100',
        )}
        popoverTarget={popoverId}
        title="デバッグ"
        type="button"
      >
        <Bug size={16} />
      </button>
      <div
        className={cn(
          // 共通（打消し）: popover の既定スタイルを打ち消した透明な外枠
          'm-0 size-auto overflow-visible border-0 bg-transparent p-0',
          // 共通（クリック）: 外枠は透過し、中の枠のみ受ける
          'pointer-events-none',
          // 共通（位置）: 上端・左端は呼び出しボタン、右端はステージの段の右端、下端は画面端から 16px
          '[position-anchor:--expedition-debug-panel] [top:anchor(top)] [left:anchor(left)] [right:anchor(--expedition-stage-section_right)] [bottom:1rem]',
        )}
        id={popoverId}
        popover="manual"
        ref={popoverRef}
      >
        <div
          className={cn(
            // 共通（見た目）: 枠・影
            'rounded border border-gray-300 bg-white p-3 shadow',
            // 共通（クリック）: 外枠の pointer-events-none を戻す
            'pointer-events-auto',
            // 共通（高さ）: 中身に合わせ、外枠を超えたら縦スクロール
            'max-h-full overflow-y-auto',
          )}
        >
          <div className="float-right ml-3 flex">
            <label
              className={cn(
                // 共通: × の左のアイコン
                'cursor-pointer rounded p-1 text-gray-600',
                // hover: 背景を薄い灰色に
                'hover:bg-gray-100',
                // フォーカス: 隠した checkbox のフォーカスを枠で示す
                'has-[:focus-visible]:outline has-[:focus-visible]:outline-2',
              )}
              title="ピン留め（Esc で閉じない）"
            >
              <input
                aria-label="ピン留め"
                className="peer sr-only"
                ref={pinInputRef}
                type="checkbox"
              />
              <Pin className="peer-checked:hidden" size={14} />
              <PinOff className="hidden peer-checked:block" size={14} />
            </label>
            <button
              aria-label="デバッグを閉じる"
              className={cn(
                // 共通: 枠の右上
                'rounded p-1 text-gray-600',
                // hover: 背景を薄い灰色に
                'hover:bg-gray-100',
              )}
              popoverTarget={popoverId}
              popoverTargetAction="hide"
              title="デバッグを閉じる"
              type="button"
            >
              <X size={14} />
            </button>
          </div>
          <div
            className={cn(
              // 子: 行の間隔 12px（最後の子は枠の padding のみ）
              '[&>*]:mb-3 [&>:last-child]:mb-0',
              // grid（スライダー）以外の子: 行内に並べ、間隔 12px。flex にしないのは × の float を回り込ませるため
              '[&>:not(.grid)]:mr-3 [&>:not(.grid)]:inline-block [&>:not(.grid)]:align-middle',
            )}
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
        </div>
      </div>
    </>
  )
}
