import { PropsWithChildren } from 'react'

import { cn } from '@/utils/cn'

type DebugGroupProps = PropsWithChildren<{
  /** グループの見出し */
  title: string
}>

/**
 * デバッグ要素の見出し付きのグループ
 *
 * - 中身は横に並べて折り返す。1 行を使い切る要素は、中身の側で `w-full` を指定する
 */
export const DebugGroup = ({ children, title }: DebugGroupProps) => (
  <section aria-label={title}>
    <p
      className={cn(
        // 共通（枠）: 左に色付きの縦線・下に区切り線
        'border-b border-l-4 border-b-gray-300 border-l-sky-600',
        // 共通（見た目）: 背景・余白・文字
        'bg-gray-50 px-2 py-0.5 text-sm font-bold',
      )}
    >
      {title}
    </p>
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5 pl-3 text-sm">
      {children}
    </div>
  </section>
)
