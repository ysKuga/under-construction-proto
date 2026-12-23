# 実装計画（移動の終了を GM の企図の終了で決める）

- [ ] actors store に actor ごとの「移動中」の項目を足す
- [ ] GM の移動の企図の終了で項目を外す listener を expedition に足す
- [ ] `Actor`・HexStage の移動の終了を、`transitionend` から項目の監視へ切り替える
- [ ] hex-stage の story で「移動中」を外す役を決める
