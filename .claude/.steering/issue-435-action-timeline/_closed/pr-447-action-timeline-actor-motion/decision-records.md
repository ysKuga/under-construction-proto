# 決定事項（歩行・向きの判断を actor へ移す）

- 2026-12-23（着手）: 07 の前に下準備の PR を挟む
  - 指示を受けたアクションは actor 自身が行う想定のため
- 2026-12-23（置き場）: player 専用でなく、全 actor 共通の `Actor` にする
  - player かどうかはデータに依らせる。専用の component は汎用性を失う
  - 外から送る action の宛先: HexStage の props を actorId ごとの表にする（store へ登録する案は範囲が広がるため不採用）
  - mob の `actions`・`interactive`: player と同じにする（mob は story のみで、データにする根拠がない）
- 2026-12-23（実装の確認）: rules-reviewer の要修正を反映し、story-verifier で hex-stage・expedition の 10 story とも OK
  - `Actor` のロジックは `index.hooks.ts` へ分けない（旧 ActorsLayer から移しただけ。分けるとファイル数が増える）
  - component の `Actor` と型の `Actor` の重なりは、型を `ActorType` で import して済ませる
  - `use-motion-on-move` は `Actor` 専用のため、`actor/_hooks/` へ置く
