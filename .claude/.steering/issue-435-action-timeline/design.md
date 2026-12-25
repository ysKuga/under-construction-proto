# 企図のタイムラインと GM による裁定

issue: #435

## 目的

actor の企図を時間軸上へ並べ、ゲームマスター（GM）が時間順に裁定して結果を確定させる仕組みを導入する。

- 出来事の発生地点と、反応する時機の判断を一元化する
- 戦闘等、複数 actor の行動の相互作用（割込み・中止・差替え）を扱えるようにする

構想: [action-timeline](../../../docs/concept/implementation/action-timeline/README.md)

## 背景・制約

- 発端: EN 切れの救助パネルが演出より先に出る（#434）
  - 救助パネルと演出が別々に EN 切れを拾い、時機を各自で決めている
  - (../issue-137-top-page-transition-target/_issues/issue-393-expedition-responsive/_closed/pr-434-expedition-rescue-timing/decision-records.md 2026-12-20)
- 企図の段階: [action-phase](../../../docs/concept/ideas/action-phase.md) の 5 段階・`interruptibleUntil`
- 時計: time-control の game-clock（`timeScale` による加速・減速）
  - ([time-control-03](../../../src/prototypes/time-control/time-control-03/README.md))
- 段階は所要時間で終える。演出は連続するアクションとして時間を確保する
- 同時刻・拮抗時の結果（技量・方針等）は戦闘の実装時に詰める
- PR は積んで分ける（1 PR の変更ファイル 10 以下）

## 基本構成

- 流れ: 決断 → 企図 → 実行 → 結果（[action-timeline](../../../docs/concept/implementation/action-timeline/README.md)「決断・企図・結果」）
- 中核（タイムライン・GM・結果の処理）は React・DOM に依存しない。時計を手で進めれば Node だけで動く（CLI でも動く形）
- 処理はタイムラインのデータと GM の中で完結させる
  - タイムライン: 企図（アクションの中身・段階・所要時間）を actor ごとの列で持つ。前の企図の終了で次が始まる
  - GM: 時計で進め、段階ごとに通知し、アクションの種類ごとに登録した結果の処理を実行する
  - 結果の処理: 実行に対する結果（進入の成否等）の決定・store の更新（actor の位置・今のアクション等）
- 規則は決断の段階で作用し、企図を足す前に抑える。企図した後には介入しない
- component は store・タイムラインを読んで描くのみ。終了の見張り・次へ進める判断・タイマーを持たない
  - React 側は Provider で GM を 1 回起動するのみ
- 入力（クリック・経路の実行）は企図を足すのみ

## 懸念・リスク

- 現状の移動は演出の完了（`HexStage-move-stop`）で終わる。所要時間で終える方針と食い違う
- expedition は game-clock 未導入。導入で移動の時間管理（`CELL_TRANSITION_MS` 等）へ手が入る
