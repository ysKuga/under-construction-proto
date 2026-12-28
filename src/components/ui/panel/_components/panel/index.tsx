'use client'

import { Pin, PinOff, X } from 'lucide-react'
import { useId } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/utils/cn'

import { usePanel } from './index.hooks'
import { PanelProps } from './index.types'

/**
 * 呼び出しボタンと、中身を子として受けるパネル
 *
 * - どこに置いても、`PanelArea` のアイコンの列へ並び、パネルは列の真下へ重なる
 * - 閉じても中身の DOM は残す（スライダー等の値を保つため）
 * - 大きさは中身に合わせ、上限を超えたら中身をスクロールする
 *   - 右: 画面の右端から 16px。より狭くする場合、`PanelArea` の親へ CSS 変数 `--panel-right-limit`（画面の右端からの距離）を指定する
 *   - 下: 画面の下端から 16px
 * - 開閉・重なり順・ピン留めは DOM へ直接反映し、再レンダリングしない
 *   - `hidden`・`aria-expanded`・`aria-pressed` は初期値のみ JSX で指定する
 * - 重なり順が変わった時は滑らせる。OS の「動きを減らす」設定では即時に切り替える
 */
export const Panel = (props: PanelProps) => {
  const { children, icon: Icon, label } = props
  const {
    areaElement,
    handleCloseClick,
    handleIconClick,
    handlePanelClick,
    handlePanelPointerDown,
    handlePinClick,
    iconButtonRef,
    panelRef,
    pinButtonRef,
  } = usePanel(props)
  /** パネルの id（呼び出しボタンの `aria-controls` から参照） */
  const panelId = useId()

  if (!areaElement) return null

  return createPortal(
    <>
      <button
        aria-controls={panelId}
        aria-expanded={false}
        aria-label={label}
        className={cn(
          // 共通: 丸いアイコンボタン
          'rounded-full border border-gray-300 bg-white p-1.5 text-gray-600',
          // hover: 背景を薄い灰色に
          'hover:bg-gray-100',
          // 開いている間: 背景を灰色に
          'aria-expanded:bg-gray-200',
        )}
        onClick={handleIconClick}
        ref={iconButtonRef}
        title={label}
        type="button"
      >
        <Icon size={16} />
      </button>
      {/* クリックで最前面へ出す。キーボードでは呼び出しボタンで同じ操作ができる */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <section
        aria-label={label}
        className={cn(
          // 共通（見た目）: 枠・影
          'rounded border border-gray-300 bg-white p-3 shadow',
          // 共通（配置）: 見出しの行の下に中身。中身が幅・高さの上限を押し広げないよう、最小を 0 にする
          'grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-2',
          // 共通（位置）: 隙間・左端揃え
          'fixed mt-1 justify-self-start',
          // 共通（anchor）: アイコンの列の真下
          '[position-anchor:--panel-area] [position-area:bottom_span-right]',
          // 共通（動き）: 重なり順の変化を滑らせる
          'transition-[translate] duration-200 ease-out motion-reduce:transition-none',
          // 閉じている間: 隠す（DOM は残す）
          '[&[hidden]]:hidden',
        )}
        hidden
        id={panelId}
        onClick={handlePanelClick}
        onPointerDown={handlePanelPointerDown}
        ref={panelRef}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold">{label}</p>
          <div className="flex">
            <button
              aria-label="ピン留め"
              aria-pressed={false}
              className="group rounded p-1 text-gray-600 hover:bg-gray-100"
              onClick={handlePinClick}
              ref={pinButtonRef}
              title="ピン留め（外側のクリック・Esc で閉じない）"
              type="button"
            >
              <Pin className="group-aria-pressed:hidden" size={14} />
              <PinOff className="hidden group-aria-pressed:block" size={14} />
            </button>
            <button
              aria-label={`${label}を閉じる`}
              className="rounded p-1 text-gray-600 hover:bg-gray-100"
              onClick={handleCloseClick}
              title={`${label}を閉じる`}
              type="button"
            >
              <X size={14} />
            </button>
          </div>
        </div>
        <div className="overflow-auto">{children}</div>
      </section>
    </>,
    areaElement,
  )
}
