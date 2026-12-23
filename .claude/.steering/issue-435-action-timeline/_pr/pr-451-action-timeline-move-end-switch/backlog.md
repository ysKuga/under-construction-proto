# 実装計画（移動の終了を移動中の項目の監視へ切り替える）

- [ ] 項目が外れたことを知らせる hook を hex-stage に足す
- [ ] `Actor` の歩行の停止を、`transitionend` から項目の監視へ切り替える
  - (decision-records.md 2026-12-23)
- [ ] `useFollowPath` のタイマーをやめ、終了の通知で次のマスへ進める
- [ ] HexStage の `HexStage-move-stop` を項目の監視へ切り替え、`onArrived` を除く
- [ ] `useAddMoveIntentOnMove`・`useMotionOnMove`・`HexStage-move-stop` の JSDoc を直す
