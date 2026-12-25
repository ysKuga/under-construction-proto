# 実装計画（企図のタイムラインと GM による裁定）

- [ ] PR を積んで導入する
  1. EN 切れ・復帰を企図にした後の残りを直す（EN 切れ・復帰は企図で進む）
     1. 購読元が無くなった `Energy-recovered` を削除し、構想文書の EN 切れの例を実装に合わせる
        - [_closed/pr-478-action-timeline-remove-energy-recovered/design.md](_closed/pr-478-action-timeline-remove-energy-recovered/design.md)
     2. 復帰の演出中は、離れたマスへの経路の「実行」も受け付けない
        - [_closed/pr-479-action-timeline-reject-path-on-busy/design.md](_closed/pr-479-action-timeline-reject-path-on-busy/design.md)
  2. #434 の救助パネルを GM の段階の購読へ替える（#434 のブランチを 1 の後へ付け替える）
  - (decision-records.md 2026-12-24・2026-12-25)
- [ ] 決断の段階で作用する規則の仕組みを作る
  - 付け外しを容易にする（特殊な状況・actor の属性や性質で変わるため）
  - (decision-records.md 2026-12-25)
