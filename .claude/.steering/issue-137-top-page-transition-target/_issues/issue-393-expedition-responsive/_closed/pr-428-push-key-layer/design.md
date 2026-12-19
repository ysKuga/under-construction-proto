# useKeyLayer へ層を命令的に積む pushKeyLayer を足す

PR: #428（親: #393）

## 目的

`useKeyLayer` の `enabled` を経ず、DOM の event（`toggle` 等）から層を積む・外せるようにする。

- デバッグ要素の Esc で閉じる（02-escape）の下準備
- 開閉を `useState` に持たず、再レンダリングしない形にするため

## 背景・制約

- 対象: [use-key-layer](../../../../../../../src/hooks/use-key-layer/index.ts)
- 基準: [docs/performance](../../../../../../../docs/performance/README.md)「開閉・トグル等の UI の表示状態」
- 層の積み順は、開いた時点で最上位にする必要がある
  - 常時積んで閉じている間 `false` を返す形では保てない
- 共有 hook の変更のため、適用（02-escape・03-pin）と PR を分ける
- 設計: (../../decision-records.md 2026-12-19 Esc・ピン留めの作り直し)

## 懸念・リスク

- `pushKeyLayer` の戻り値（層を外す関数）を呼び忘れると、層が残り続ける
