import { cn } from '@/utils/cn'

/** ボタン・select・入力欄の枠のクラス（選択肢パネルのボタンと同じ見た目） */
export const DEBUG_CONTROL_CLASS_NAME =
  'rounded border border-gray-300 bg-white px-3 py-1 text-sm hover:bg-gray-100'

/** チェックボックスの label のクラス */
export const DEBUG_CHECKBOX_LABEL_CLASS_NAME = 'flex items-center gap-2'

/**
 * select・入力欄の行のクラス
 *
 * - 調整スライダー（`SLIDER_LABEL_CLASS_NAME`）と揃える。`md` 未満は値の右端、`md` 以上はバーの左端
 */
export const DEBUG_ROW_CLASS_NAME = cn(
  // 共通: 親の幅を使い切る grid
  'grid w-full items-center gap-x-2',
  // md 未満: 見出し | 操作（右端に寄せる）
  'grid-cols-[minmax(0,1fr)_auto]',
  // md 以上: 見出し 10em | 操作
  'md:grid-cols-[10em_minmax(0,1fr)]',
  // select: 列の幅へ広げず、中身の幅にする
  '[&>select]:justify-self-start',
)
