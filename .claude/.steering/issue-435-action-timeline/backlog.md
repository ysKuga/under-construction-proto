# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. expedition の移動の結果: クリックで move 企図を足し、進入の成否を結果で返して位置を更新する
     1. `12-move-outcome`: 移動の結果の処理と、React なしのテスト
        - [design.md](_closed/pr-455-action-timeline-move-outcome/design.md)
     2. `13-...`: クリックで企図を足す形への適用（12 の上に積む）
  2. 経路の実行を move 企図の並びにし、HexStage の `followPath`・`useFollowPath`・`moveTo` を除く
  3. Actor の歩行を、GM の側が actors store へ書く今のアクションの反映にする
  4. `MoveTimingReadout` を「GM の企図の終了」と「画面の移動の終了」の比較へ替える
  5. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  6. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 6 の前段へ付け替える）
  - (decision-records.md 2026-12-24・2026-12-25)
- [ ] 決断の段階で作用する規則の仕組みを作る
  - 付け外しを容易にする（特殊な状況・actor の属性や性質で変わるため）
  - (decision-records.md 2026-12-25)
