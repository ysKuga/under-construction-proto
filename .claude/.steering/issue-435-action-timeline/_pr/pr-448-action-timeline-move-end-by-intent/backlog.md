# 実装計画（移動の終了を GM の企図の終了で決める）

- [ ] actors store に actor ごとの「移動中」の項目を足す
  - `moveActor`（移動種別 `move`）で付け、`endMove` で外す
- [ ] GM の移動の企図の終了で項目を外す listener を expedition に足す
- [ ] hex-stage の story で、`HexStage-move-start` から `moveDurationMs` 後に項目を外す
  - (decision-records.md 2026-12-23)
