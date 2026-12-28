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
 * - 大きさは中身に合わせ、画面の右端・下端から 16px を超えたら中身をスクロールする
 * - 重なり順が変わった時は滑らせる。OS の「動きを減らす」設定では即時に切り替える
 */
export const Panel = (props: PanelProps) => {
  const { children, icon: Icon, label } = props
  const {
    areaElement,
    handleCloseClick,
    handleIconClick,
    handlePanelClick,
    handlePinClick,
    open,
    panelStyle,
    pinned,
  } = usePanel(props)
  /** ピン留めボタンのアイコン（クリックで変更される先） */
  const PinIcon = pinned ? PinOff : Pin
  /** パネルの id（呼び出しボタンの `aria-controls` から参照） */
  const panelId = useId()

  if (!areaElement) return null

  return createPortal(
    <>
      <button
        aria-controls={panelId}
        aria-expanded={open}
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
          // 共通（配置）: 見出しの行の下に中身
          'flex-col gap-2',
          // 共通（位置）: アイコンの列の真下・左端揃え
          'fixed [position-anchor:--expedition-panel-area] [position-area:bottom_span-right]',
          // 共通（動き）: 重なり順の変化を滑らせる
          'transition-[translate] duration-200 ease-out motion-reduce:transition-none',
          // 開閉: 閉じても DOM は残す
          open ? 'flex' : 'hidden',
        )}
        id={panelId}
        onClick={handlePanelClick}
        style={panelStyle}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold">{label}</p>
          <div className="flex">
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
        <div className="min-h-0 overflow-y-auto">{children}</div>
      </section>
    </>,
    areaElement,
  )
}
