# 移動の企図に対する結果の処理

PR: #455（親: #435）

## 目的

expedition の 1 マスの移動の企図に対して、進入の成否を決めて位置を更新する結果の処理を作る。

- 計画し直した PR の C（親 backlog の 1）の前半。作成のみ
- React なしで、時計を手で進めれば動く

## 背景・制約

- GM（`createTimelineStore`）は、アクションの種類ごとに登録した結果の処理を実行する
  - (../../_closed/pr-454-action-timeline-game-master/design.md)
- 中核は React・DOM に依存しない（[game-core-independence](../../../../rules/game-core-independence.md)）
- 画面の移動は、actors store の位置の更新で始まる
- 範囲外
  - expedition への登録・クリックで企図を足す形への適用（次の PR）
  - EN の消費・アイテム・履歴等の処理（`handleCellChange`）を React の外へ移すこと

## 基本構成

- 置き場: `expedition/_outcomes/<アクションの種類>/`
- 移動の企図の段階
  - 実行（0ms）: 終わりに結果を決める
  - 成否結果（1 マスの移動時間）: 画面の移動の間、actor の次の企図を待たせる
- 進入の判定: 隣接・フェーズ・EN の残量・障害物・一方通行の壁
- 進入できた時: 位置を更新し、渡された関数（進入後の処理）を呼ぶ

## 懸念・リスク

- 進入を拒否された場合も、企図は 1 マスの移動時間だけ続く
  - クリックでは進入できないマスの企図を足さないため、当面は表に出ない
