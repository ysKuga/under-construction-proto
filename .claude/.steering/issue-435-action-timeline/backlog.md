# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. expedition へ適用し、1 マスの移動を企図として載せる（観察のみ、挙動は変えない）
     - デバッグ要素で GM の終了時刻と `HexStage-move-stop` を並べて見る
     - [_closed/pr-445-action-timeline-expedition-move-intent/design.md](_closed/pr-445-action-timeline-expedition-move-intent/design.md)
  2. 移動の終了を GM の時刻で決める（HexStage・follow-path）
  3. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  4. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 4 の前段へ付け替える）
  - 2 以降は 1 の観察結果で見直す
    - (decision-records.md 2026-12-21)
