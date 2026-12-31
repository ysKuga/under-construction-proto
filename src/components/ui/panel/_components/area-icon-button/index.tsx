import { LucideIcon } from 'lucide-react'
import { ComponentProps } from 'react'

import { cn } from '@/utils/cn'

type AreaIconButtonProps = {
  /** アイコン */
  icon: LucideIcon
  /** 名前（読み上げ・ツールチップ） */
  label: string
} & Omit<
  ComponentProps<'button'>,
  'aria-label' | 'children' | 'className' | 'title' | 'type'
>

/** アイコンの列（`PanelArea`）に並べる丸いボタンの見た目 */
export const AreaIconButton = (props: AreaIconButtonProps) => {
  const { icon: Icon, label, ...buttonProps } = props

  return (
    <button
      {...buttonProps}
      aria-label={label}
      className={cn(
        // 共通: 丸いアイコンボタン
        'rounded-full border border-gray-300 bg-white p-1.5 text-gray-600',
        // hover: 背景を薄い灰色に
        'hover:bg-gray-100',
        // パネルを開いている間: 背景を灰色に
        'aria-expanded:bg-gray-200',
        // 押された状態の間: 背景を灰色に
        'aria-pressed:bg-gray-200',
        // 操作できない間: 薄くする
        'disabled:cursor-not-allowed disabled:opacity-50',
      )}
      title={label}
      type="button"
    >
      <Icon size={16} />
    </button>
  )
}
