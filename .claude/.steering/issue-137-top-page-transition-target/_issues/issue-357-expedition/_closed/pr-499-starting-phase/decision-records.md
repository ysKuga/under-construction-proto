# 決定事項（ゲームのフェーズへ「開始」を足す）

- 2026-12-30（構成）: 開始 = `starting`、進行 = `playing`、終了 = `clearing`・`cleared` とする
- 2026-12-30（選択・アクション）: フェーズへ足さず、player の行為（player-activity store）で見る
  - `idle` が選択、`moving`・`charging` がアクションに当たる
  - 理由: 同じ状態を 2 か所で管理しないため。敵のターン等、player の行為だけで決まらない区切りが要る時に見直す
