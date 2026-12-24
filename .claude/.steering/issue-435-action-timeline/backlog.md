# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. 中核のデータ: 企図のアクションの中身・actor ごとの列・段階の開始の記録
     - [_closed/pr-452-action-timeline-intent-queue/design.md](_closed/pr-452-action-timeline-intent-queue/design.md)
  2. GM: 段階ごとの通知・規則の実行・残りの企図の中止。React なしのシナリオのテスト
  3. expedition の移動の規則: クリックで move 企図を足し、規則が進入を判定して位置を更新する
  4. 経路の実行を move 企図の並びにし、HexStage の `followPath`・`useFollowPath`・`moveTo` を除く
  5. Actor の歩行を、規則が actors store へ書く今のアクションの反映にする
  6. `MoveTimingReadout` を「GM の企図の終了」と「画面の移動の終了」の比較へ替える
  7. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  8. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 8 の前段へ付け替える）
  - (decision-records.md 2026-12-24)
