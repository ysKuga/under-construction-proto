# HexStage の移動の実行を除く

PR: #464（親: #435、#463 の上に積む）

## 目的

GM へ移して使われなくなった、HexStage の移動の実行を除く。expedition の挙動は変えない。

## 背景・制約

- 移動の判定・位置の更新は、GM の結果の処理が行う
- 傾きの設定（`setTilt`）・ワープ（`warp`）の handle は残す
- 試作（proto-03）が使う `Stage07` は別の実装のため変えない

## 基本構成

- 除くもの: `followPath`・`moveTo`・`useFollowPath`・`useHexMove`・`canEnterCell`・`onCellChange`・`onFollowPathEnd`
- HexStage は、actors store の位置を描き、クリックと画面の到着を知らせるのみ
- 単体（story）の隣接クリック移動は `MoveOnAdjacentCellClick` が actors store の位置を直接更新する

## 懸念・リスク

- 移動の開始（`HexStage-move-start`）は、位置を更新する側が発行する。発行を忘れると停止の扱いがずれる
