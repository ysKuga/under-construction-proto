import { ReactNode, RefObject } from 'react'

/** パネルへ並べる選択肢 1 つ */
export type Choice = {
  /**
   * 選択肢の識別子。描画の key に使う
   *
   * - 常駐以外で前回と同じ id が 1 つも残らない時にパネルを開く。開き直したい時（内容の再提示）は id を変える
   */
  id: string
  /** 表示する文言 */
  label: ReactNode
  /** 選択時 */
  onSelect: () => void
  /** 押下中の表示にするか（`aria-pressed`）。未指定なら押下の状態を持たない */
  pressed?: boolean
  /**
   * 常に並べておく選択肢か（未指定なら `false`）
   *
   * - パネルの自動の開閉では、無いものとして扱う
   */
  resident?: boolean
}

export type UseChoicePanelContentReturn = {
  /**
   * パネルへ並べる選択肢
   *
   * - 各機能が登録した選択肢（`_stores/choices`）。選択時に `Expedition-choice-select` を発行する
   */
  choices: Choice[]
  /** パネルの中身。操作の拒否で、これを入れているパネルごと揺らす */
  contentRef: RefObject<HTMLDivElement | null>
}
