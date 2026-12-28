# 決定事項（パネルの共通の部品を expedition から独立させる）

- 2026-12-28（置き場）: `src/components/ui/panel/` へ置く
  - 不採用: `src/features/panels/`。`features/` 直下へ UI の部品を足さない
  - story は `ui/` の他の部品に合わせ `panel.stories.tsx` とする
- 2026-12-28（公開するもの）: `PanelsStoreProvider`・`PanelArea`・`Panel` のみ `index.ts` から公開する
  - store の hook は、使う側が必要になった時に足す
- 2026-12-28（右の上限）: CSS 変数 `--panel-right-limit`（画面の右端からの距離）で渡す
  - 理由: 開閉のたびに DOM へ直接反映する値で、CSS だけで完結する
  - 不採用: `Panel` の props。パネルごとに同じ値を渡すことになる
