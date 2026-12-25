# 移動の終了の計測を HexStage-cell-reach で行う

PR: #465（親: #435、#464 の上に積む）

## 目的

移動の終了の計測（`MoveTimingReadout`）で、画面の到着を `HexStage-cell-reach` で受ける。

## 背景・制約

- 後の PR で、`HexStage-move-stop` を GM の移動の終了で発行する形へ替える
  - 替えた後は、画面の到着を表さない
- `HexStage-cell-reach` はワープでも発行されるため、ワープは計測しない

## 懸念・リスク

- 到達はマスの中心の範囲内に入った時点（一定間隔の判定）のため、画面の停止より数十 ms 早い
