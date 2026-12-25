# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. Actor の歩行を、GM の側が actors store へ書く今のアクションの反映にする
     1. `MoveTimingReadout` の画面の到着を `HexStage-cell-reach` で受ける: [design.md](_closed/pr-465-action-timeline-readout-cell-reach/design.md)
     2. actors store へ actor ごとの今のアクションを足す: [design.md](_closed/pr-466-action-timeline-current-action/design.md)
     3. 移動の結果の処理で、今のアクションを書く・消す: [design.md](_closed/pr-467-action-timeline-move-current-action/design.md)
     4. `Actor` を、今のアクションが移動の間だけ歩く形へ替える: [design.md](_closed/pr-468-action-timeline-walk-on-action/design.md)
     5. `HexStage-move-stop` を移動の結果の処理が発行する: [design.md](_closed/pr-469-action-timeline-move-stop-by-outcome/design.md)
     6. HexStage の到着の見張り（`hasNextMove`・`onArrived`）を除く: [design.md](_closed/pr-470-action-timeline-remove-arrival/design.md)
  2. 画面の移動・歩行を時計（`timeScale`）に従わせる
     - 停止: 移動・足踏みともその位置で止まる
     - 減速・加速: 移動・歩行とも同じ割合で変わる
     - 今は 0.25 倍で移動と停止を繰り返す（画面の移動が等倍のまま、次のマスの企図を待つため）
  3. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
  4. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 4 の前段へ付け替える）
  - (decision-records.md 2026-12-24・2026-12-25)
- [ ] 決断の段階で作用する規則の仕組みを作る
  - 付け外しを容易にする（特殊な状況・actor の属性や性質で変わるため）
  - (decision-records.md 2026-12-25)
