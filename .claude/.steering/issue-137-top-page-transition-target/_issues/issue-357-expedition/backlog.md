# 実装計画（find-path の本実装 expedition への移行）

- [ ] リセットを見直す（PR を積む）
  1. 文言を「リセット」へ変える
     - [_closed/pr-517-reset-label/design.md](_closed/pr-517-reset-label/design.md)
  2. 上昇の演出を作る
     - [_closed/pr-518-rise-performance/design.md](_closed/pr-518-rise-performance/design.md)
  3. リセットの実行時に上昇させる
     - [_closed/pr-519-rise-on-reset/design.md](_closed/pr-519-rise-on-reset/design.md)
  4. 常駐の選択肢を、選択肢パネルの自動の開閉の判定から除く
     - [_closed/pr-520-resident-choice/design.md](_closed/pr-520-resident-choice/design.md)
  5. リセットの受付を、EN 切れ以外でも受け付ける形へ緩める
     - [_closed/pr-521-accept-reset/design.md](_closed/pr-521-accept-reset/design.md)
  6. 「リセット」を選択肢へ常駐させ、緊急時以外は確認ダイアログを出す
     - [_closed/pr-522-reset-choice/design.md](_closed/pr-522-reset-choice/design.md)
  - (decision-records.md 2026-12-31 リセットの見直し)
- [ ] 系列外からの直接 import を共通置き場経由へ改める（任意、着手予定なし）
  - 現状: `expedition/_prototypes` の proto-01/02/03・`_stores` → stage-06/07・time-control-03、stage-07 → time-control-03/types
  - 昇格候補の筆頭: `time-control-03/types`（4 か所から参照）
  - (decision-records.md 2026-10-17 import 方針)
