# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  0. actor の EventTarget を actors store で持つ（#447 と 1 の間に積む）
     - [design](_closed/pr-450-action-timeline-actor-event-targets/design.md)
  1. 移動の終了を GM の時刻で決める（4 つの PR に分ける）
     - 画面の移動は見た目のみ。描画の待ちの分遅れて追いつく
     - (decision-records.md 2026-12-23)
     1. actors store の「移動中」の項目と、GM の企図の終了で外す listener
        - [_pr/pr-448-action-timeline-move-end-by-intent/design.md](_pr/pr-448-action-timeline-move-end-by-intent/design.md)
     2. `Actor`・HexStage・`useFollowPath` の終了を、`transitionend` から項目の監視へ切り替える
        - [_pr/pr-451-action-timeline-move-end-switch/design.md](_pr/pr-451-action-timeline-move-end-switch/design.md)
     3. 移動中の隣のマスのクリックを拒否する
     4. `MoveTimingReadout` を「GM の企図の終了」と「画面の移動の終了」の比較へ替える
  2. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  3. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 3 の前段へ付け替える）
