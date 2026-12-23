# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. 歩行・向きの判断を HexStage から actor へ移す（下準備、挙動は変えない）
     - [_closed/pr-447-action-timeline-actor-motion/design.md](_closed/pr-447-action-timeline-actor-motion/design.md)
  2. 移動の終了を GM の時刻で決める（HexStage・follow-path）
     - 画面の移動は見た目のみ。描画の待ちの分遅れて追いつく
     - (decision-records.md 2026-12-23)
  3. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  4. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 4 の前段へ付け替える）
