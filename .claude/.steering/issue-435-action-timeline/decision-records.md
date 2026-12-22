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
- 2026-12-21（expedition への時計の適用）: 時計を store として置き、EN スポットの補給を時計の時刻で進めた（PR #441）
  - [_closed/pr-441-action-timeline-expedition-game-clock/design.md](_closed/pr-441-action-timeline-expedition-game-clock/design.md)
- 2026-12-21（EN スポットの残量の復元）: デバッグ要素にスポットの残量を初期値へ戻すボタンを置いた（PR #442、#441 の上に積む）
  - [_closed/pr-442-action-timeline-spot-stock-restore/design.md](_closed/pr-442-action-timeline-spot-stock-restore/design.md)
- 2026-12-21（移動の企図化）: EN 切れの移行の前に、移動も企図にする
  - 最小の変更から積み、2 つ目の PR（観察のみ）で範囲・方針を確かめる
  - EN 復帰も企図にする（切替式の偶奇を GM の状態で持つ）
- 2026-12-21（タイムラインの store）: 企図の追加・時計の時刻での進行・記録を持つ store と確認用の story を作った（PR #444）
  - [_closed/pr-444-action-timeline-timeline-store/design.md](_closed/pr-444-action-timeline-timeline-store/design.md)
