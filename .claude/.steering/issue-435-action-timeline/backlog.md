# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. EN 切れ・復帰を企図にする（停止待ち・偶奇管理・300ms のタイマーを除く）
     - 0.25 倍で、演出の始まりに腕の角度が飛ぶのも直す（待ちの 300ms が実時間のため）
     1. EN 切れ・復帰の企図と結果の処理を作る
        - [_closed/pr-474-action-timeline-energy-out-intent/design.md](_closed/pr-474-action-timeline-energy-out-intent/design.md)
     2. Actor が今のアクション `energy-out` を予防姿勢へ反映する
        - [_closed/pr-475-action-timeline-energy-out-posture/design.md](_closed/pr-475-action-timeline-energy-out-posture/design.md)
     3. expedition へ適用する（停止・EN の増減で企図を足す）
        - [_closed/pr-476-action-timeline-run-energy-actions/design.md](_closed/pr-476-action-timeline-run-energy-actions/design.md)
     4. 使わなくなった停止待ち・登録・タイマーを削除する
        - [_closed/pr-477-action-timeline-remove-energy-out-wait/design.md](_closed/pr-477-action-timeline-remove-energy-out-wait/design.md)
     5. 購読元が無くなった `Energy-recovered` を削除し、構想文書の EN 切れの例を実装に合わせる
  2. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 1 の後へ付け替える）
  - (decision-records.md 2026-12-24・2026-12-25)
- [ ] 決断の段階で作用する規則の仕組みを作る
  - 付け外しを容易にする（特殊な状況・actor の属性や性質で変わるため）
  - (decision-records.md 2026-12-25)
