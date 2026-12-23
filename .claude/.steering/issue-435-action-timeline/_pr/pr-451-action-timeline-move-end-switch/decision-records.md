# 決定事項（移動の終了を移動中の項目の監視へ切り替える）

- 2026-12-23（方針）: #448 で決めた次の PR の方針で進める
  - 自動移動はタイマーをやめ、項目が外れた時に次のマスへ進む
  - `Actor` は microtask の後に読み直してから歩行を止める
  - (../pr-448-action-timeline-move-end-by-intent/decision-records.md 2026-12-23)
