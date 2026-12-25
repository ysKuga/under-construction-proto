# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. 経路の実行を move 企図の並びにし、HexStage の `followPath`・`useFollowPath`・`moveTo` を除く
     1. GM へ企図の完了時の処理を足す: [design.md](_closed/pr-459-action-timeline-intent-complete/design.md)
     2. `_actions/move` へ経路から企図の並びを作る関数と、途中停止・完了の通知を足す: [design.md](_closed/pr-460-action-timeline-path-move-intents/design.md)
     3. 「実行」で企図の並びを足す形へ替え、観察用の企図（`useAddMoveIntentOnMove`）を除く: [design.md](_closed/pr-461-action-timeline-execute-path-intents/design.md)
     4. 途中停止から EN 切れの演出までの間を保つ: [design.md](_closed/pr-462-action-timeline-energy-out-delay/design.md)
     5. HexStage へ渡す移動の判定・通知を除く: [design.md](_closed/pr-463-action-timeline-stage-move-props/design.md)
     6. HexStage の `followPath`・`moveTo`・`useFollowPath`・`useHexMove`・`canEnterCell` を除く: [design.md](_closed/pr-464-action-timeline-hex-stage-move/design.md)
  2. Actor の歩行を、GM の側が actors store へ書く今のアクションの反映にする
  3. `MoveTimingReadout` を「GM の企図の終了」と「画面の移動の終了」の比較へ替える
  4. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  5. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 5 の前段へ付け替える）
  - (decision-records.md 2026-12-24・2026-12-25)
- [ ] 決断の段階で作用する規則の仕組みを作る
  - 付け外しを容易にする（特殊な状況・actor の属性や性質で変わるため）
  - (decision-records.md 2026-12-25)
