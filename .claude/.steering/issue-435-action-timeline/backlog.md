# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. 画面の移動・歩行を時計（`timeScale`）に従わせる
     1. box-bot の動きの進む速さを `timeScale` で変えられるようにする
        - [_closed/pr-471-action-timeline-box-bot-time-scale/design.md](_closed/pr-471-action-timeline-box-bot-time-scale/design.md)
     2. HexStage の画面の移動・到達の判定・bot の動きを `timeScale` に合わせる
        - [_closed/pr-472-action-timeline-hex-stage-time-scale/design.md](_closed/pr-472-action-timeline-hex-stage-time-scale/design.md)
     3. expedition の時計の `timeScale` を HexStage へ渡す
        - [_closed/pr-473-action-timeline-stage-time-scale/design.md](_closed/pr-473-action-timeline-stage-time-scale/design.md)
     - 停止: 移動・足踏みともその位置で止まる
     - 減速・加速: 移動・歩行とも同じ割合で変わる
     - アクションの途中で変えても、その場で効く
     - 今は 0.25 倍で移動と停止を繰り返す（画面の移動が等倍のまま、次のマスの企図を待つため）
  2. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
     - 0.25 倍で、演出の始まりに腕の角度が飛ぶのも直す（待ちの 300ms が実時間のため）
  3. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 3 の前段へ付け替える）
  - (decision-records.md 2026-12-24・2026-12-25)
- [ ] 決断の段階で作用する規則の仕組みを作る
  - 付け外しを容易にする（特殊な状況・actor の属性や性質で変わるため）
  - (decision-records.md 2026-12-25)
