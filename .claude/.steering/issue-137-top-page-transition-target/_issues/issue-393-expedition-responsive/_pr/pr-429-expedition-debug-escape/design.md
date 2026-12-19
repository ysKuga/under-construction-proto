# デバッグ要素を Esc で閉じる

PR: #429（親: #393）

## 目的

デバッグ要素のポップオーバーを Esc で閉じられるようにする。

- 開閉を `useState` に持たず、再レンダリングしない形にする
- ピン留めは次の PR（`393-debug-escape-03-pin`）

## 背景・制約

- 対象: [debug-panel](../../../../../../../src/components/pages/expedition/_components/debug-panel)
- 基準: [docs/performance](../../../../../../../docs/performance/README.md)「開閉・トグル等の UI の表示状態」
- `toggle` event で、開いた時に `pushKeyLayer` で層を積み、閉じた時に外す
  - `pushKeyLayer`: [use-key-layer](../../../../../../../src/hooks/use-key-layer/index.ts)（PR #428、[design](../../_closed/pr-428-push-key-layer/design.md)）
- Esc で閉じた時、keydown を `preventDefault()` する
  - しないとブラウザ標準の Esc で選択肢パネル（`popover="auto"`）まで閉じる
- 設計: (../../decision-records.md 2026-12-19 Esc・ピン留めの作り直し)

## 懸念・リスク

- `popover="auto"` の選択肢パネルがデバッグの呼び出しボタンを覆い、選択肢 → デバッグの順に開けない（既知、親 backlog「パネルの表示領域」）
