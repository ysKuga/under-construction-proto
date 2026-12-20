# 決定事項（企図のタイムラインと GM による裁定）

- 2026-12-20（着手）: 独立 issue #435 として進める（親なし）
  - #434 は GM の導入後に GM の段階の購読で直す
- 2026-12-20（PR 分割）: 中核 → 時計 → EN 切れの移行 → #434 の順に積む
- 2026-12-20（GM の中核）: 段階を所要時間で進める純粋関数・企図と記録の型を作った（PR #436）
  - [_closed/pr-436-action-timeline-core/design.md](_closed/pr-436-action-timeline-core/design.md)
- 2026-12-20（時計の PR の分割）: 時計の作成（#439）と expedition への適用を別 PR にする
  - 機能の作成と適用を混ぜない
- 2026-12-20（ゲーム内の時計）: 実時間 × `timeScale` で進む時計と確認用の story を作った（PR #439）
  - [_closed/pr-439-action-timeline-game-clock/design.md](_closed/pr-439-action-timeline-game-clock/design.md)
