# actor の役割

盤面上の actor（player・mob 等）が受けたアクション（歩く・止まる・向く等）、actor 自身が判断して行う。

- actor: 自分の actorId についての判断（向き・歩行の開始・停止等）を持つ
- 盤面（HexStage 等）: 描画と検証（進入できるか等）のみ。actor ごとの判断を持たない
- player 専用の component を作らない
  - 全 actor を同じ component で描く
  - player かどうかは actorId とデータで決める

## 理由

PR #447 で、歩行・向きの判断が HexStage にあり、player の bot だけ ActorsLayer で別に描いていた。\
GM の企図の終了を actor ごとに受けて止まる形（action-timeline）にするため、全 actor 共通の `Actor` へ移した。
