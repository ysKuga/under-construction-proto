# ページ横断の機能の置き場（`src/features/`）

複数のページから使う機能（純粋関数・型・確認用の component 等）、`src/features/<機能>/` へ置く。

- 特定のページでのみ使う → `src/components/pages/<ページ>/` 配下
- 汎用の UI 部品（パネル・ボタン等） → `src/components/ui/<部品>/`
- 汎用の hook・utility（機能の単位を持たない） → `src/hooks/`・`src/utils/`
- 前例: `term-registry`
- `src/components/` 配下で `src/features/` を import してよいのは `pages/` のみ
  - 他の配下と `src/hooks/`・`src/lib/`・`src/types/`・`src/utils/` からは禁止（ESLint の `import/no-restricted-paths`）

## 構成

```
src/features/<機能>/
  index.ts           # 公開する関数・component の re-export
  types.ts           # 機能の型
  index.stories.tsx  # 機能の確認用 story
  _lib/              # 純粋関数とテスト（xxx.ts・xxx.test.ts）
  _components/       # 機能の表示 component
  <機能固有>/        # 機能に固有の置き場（例: term-registry の terms/）
```

- 使わない置き場は作らない
- story は機能の直下（`index.stories.tsx`）に置く
  - `_components/` 配下の component の story も同じ
  - 理由: 機能の確認の入口を 1 つにする（Storybook の階層 `features/<機能>`）

## 理由

PR #436（action-timeline）で、GM の中核の置き場を expedition 配下で計画し、「ページ横断の置き場にして」と訂正を受けた。\
置き場の候補（`src/lib`・`src/utils` 等）を調べ直し、steering を書き直した。\
story の置き場も、rules-reviewer の「要検討」を受けてユーザーへ確認した。
