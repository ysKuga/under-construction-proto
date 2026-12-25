# HexStage の到着の見張りを除く

PR: #470（親: #435、#469 の上に積む）

## 目的

停止の通知を結果の処理へ移して使わなくなった、HexStage の到着の見張りを除く。

## 背景・制約

- 除くもの: `hasNextMove`・`onArrived`・HexStage による `HexStage-move-stop` の発行
- 停止の通知は、1 回の停止で 1 回だけになる
- 画面のマスへの到達は、これまでどおり `HexStage-cell-reach` で知る

## 懸念・リスク

- HexStage 単体（story）では、`HexStage-move-stop` が発行されなくなる。使う story は無い
