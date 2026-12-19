# デバッグ要素のピン留め

PR: #431（親: #393）

## 目的

デバッグ要素のポップオーバーをピン留めできるようにする。

- ピン留めを `useState` に持たず、再レンダリングしない形にする
- ピン留め中は Esc で閉じない（下の層へ回す）

## 背景・制約

- 対象: [debug-panel](../../../../../../../src/components/pages/expedition/_components/debug-panel)
- 基準: [docs/performance](../../../../../../../docs/performance/README.md)「開閉・トグル等の UI の表示状態」
- ピン留め: `sr-only peer` の checkbox + `peer-checked:` でアイコンを切り替える
  - Esc の処理は押下時に `.checked` を読み、ピン留め中は `false` を返して下の層へ回す
  - ピン留めの解除で層を積み直さない（開いた時点の位置のまま）
  - 閉じた時（× 含む）、`toggle` event で checkbox を外す
- Esc で閉じる処理: [use-effect-close-on-escape](../../../../../../../src/components/pages/expedition/_components/debug-panel/_hooks/use-effect-close-on-escape.ts)（PR #429、[design](../../_closed/pr-429-expedition-debug-escape/design.md)）
- PR #417 の試作からピン留め部分のみ取り込む
  - checkbox・`pinInputRef`・`peer-checked:` のアイコン切替・閉じた時に checkbox を外す処理
- 設計: (../../decision-records.md 2026-12-19 Esc・ピン留めの作り直し)

## 懸念・リスク

- 375px で右上のアイコンが 44px 幅になり、最初の行がアイコンの下へ落ちる（許容済み、../../decision-records.md 2026-12-19 Esc・ピン留めの作り直し）
