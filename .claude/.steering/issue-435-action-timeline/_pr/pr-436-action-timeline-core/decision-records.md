# 決定事項（GM の中核）

- 2026-12-20（着手）: 中核は純粋関数とテストのみ。画面へ組み込まない
- 2026-12-20（置き場）: `src/features/action-timeline/`
  - 理由: 戦闘等、expedition 以外からも使うため、ページ横断の置き場にする
  - `src/features/` の前例: `term-registry`（`types.ts`・`_lib/`・`index.ts`）
  - `src/lib/` は外部ライブラリの補助（react-query・rxjs）のため不採用
