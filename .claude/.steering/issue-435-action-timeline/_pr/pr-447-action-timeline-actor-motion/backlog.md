# 実装計画（歩行・向きの判断を actor へ移す）

- [ ] 全 actor 共通の `Actor` を作り、ActorsLayer を `Actor` を並べる形にする
- [ ] 歩行・向きの判断を HexStage から `Actor` へ移す
  - `useHexMove` の `onFacingChange`・warp の時の向きを含む
- [ ] HexStage の `actorEventTarget` を actorId ごとの表へ替える
- [ ] story-verifier で expedition・hex-stage の story の挙動が変わらないことを確認する
