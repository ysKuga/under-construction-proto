# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. タイムラインの store を作る（機能と確認用の story のみ）
     - [_closed/pr-444-action-timeline-timeline-store/design.md](_closed/pr-444-action-timeline-timeline-store/design.md)
  2. expedition へ適用し、1 マスの移動を企図として載せる（観察のみ、挙動は変えない）
     - デバッグ要素で GM の終了時刻と `HexStage-move-stop` を並べて見る
  3. 移動の終了を GM の時刻で決める（HexStage・follow-path）
  4. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  5. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 5 の前段へ付け替える）
  - 3 以降は 2 の観察結果で見直す
    - (decision-records.md 2026-12-21)
