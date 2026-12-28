# id 属性

`id` 属性（`popoverTarget`・`aria-controls`・`htmlFor` 等から参照する id）、固定の文字列の定数でなく `useId()` で作る。

```tsx
// 悪い例
const POPOVER_ID = 'expedition-debug-panel'

// 良い例
/** ポップオーバーの id（呼び出しボタンの `popoverTarget` から参照） */
const popoverId = useId()
```

- 理由: 同じ component が 1 ページに複数出ると id が重複する
  - 例: Storybook の Docs ページ（複数の story を 1 ページに並べる）
  - 重複すると `popoverTarget` 等は最初の要素を参照し、別の component のポップオーバーが開く
- 前例: 共通のパネル（`src/components/ui/panel` の `Panel`）
- 構成分割（[hooks.md](hooks.md)）の component でも、`index.tsx` で直接呼んでよい
  - JSX の要素同士を結ぶ値で、ロジックを持たないため

## 対象外

- CSS anchor 名（`[anchor-name:--xxx]` 等）
  - Tailwind はソース中の完全なクラス名のみ拾い、実行時に組み立てられない（[tailwind.md](../tailwind.md)）
  - `useId()` の値は `:` を含み、そのままでは CSS の名前に使えない
- 外部（ページ外のリンク・テスト等）から固定の値で参照する必要がある id

## 理由

PR #417 の分割（デバッグ要素のポップオーバー化）で、ポップオーバーの id を固定の定数（`POPOVER_ID`）で定義していた。\
同じ形が stage-settings にもあり、定数で定義しがちなため明文化した。
