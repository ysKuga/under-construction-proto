# 隣のマスのクリックを移動の企図にし、結果で位置を更新する

PR: #456（親: #435、#455 の上に積む）

## 目的

expedition の隣のマスのクリックで移動の企図を足し、GM が確定させた結果で位置を更新する。

- 計画し直した PR の C（親 backlog の 1）の後半。適用のみ

## 背景・制約

- 移動の結果の処理: (../../_closed/pr-455-action-timeline-move-outcome/design.md)
- 自動移動（`followPath`）は HexStage の `tryMove` のまま。親 backlog の 2 で企図の並びにする
  - 観察用の企図（`useAddMoveIntentOnMove`）は、自動移動の分だけ残す
- 画面の移動の終了（`HexStage-move-stop`）は従来どおり

## 基本構成

- 決断: クリックの listener が、移動中か・進入できるかを見る
  - 移動中（GM の移動の企図が終わっていない）: 何もしない
  - 進入できない: 企図を足さず、目標として経路を提示する
  - 進入できる: 移動の企図を足す
- 結果: 位置の更新 → `HexStage-move-start` の発行 → 今の `handleCellChange`
- 登録: ステージの hook が、結果の処理を GM へ登録する

## 懸念・リスク

- 時計が停止・減速中は、次のマスのクリックを受け付けるまでの時間が延びる
  - 画面の移動の速さは `timeScale` に従わない（親の決定 2026-12-23 で対象外）
