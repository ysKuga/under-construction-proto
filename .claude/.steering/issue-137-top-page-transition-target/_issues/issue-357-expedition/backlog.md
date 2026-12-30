# 実装計画（find-path の本実装 expedition への移行）

- [ ] 系列外からの直接 import を共通置き場経由へ改める（任意、着手予定なし）
  - 現状: `expedition/_prototypes` の proto-01/02/03・`_stores` → stage-06/07・time-control-03、stage-07 → time-control-03/types
  - 昇格候補の筆頭: `time-control-03/types`（4 か所から参照）
  - (decision-records.md 2026-10-17 import 方針)
- [ ] route を配線する
  - 現状: `src/app` に未設置
- [ ] actors store を、actor の情報と表示に使う DOM とに分ける
  1. DOM を持つ store の作成（PR #495）
     - [_closed/pr-495-actor-elements-store/design.md](_closed/pr-495-actor-elements-store/design.md)
  2. アンカー・コンテナの移行（PR #496）
     - [_closed/pr-496-actor-elements-apply/design.md](_closed/pr-496-actor-elements-apply/design.md)
  3. actors を actor ごとの情報へ変更（PR #497）
     - [_closed/pr-497-actor-info/design.md](_closed/pr-497-actor-info/design.md)
  4. actors store を `expedition/_stores/` へ移動（PR #498）
     - [_closed/pr-498-actors-store-move/design.md](_closed/pr-498-actors-store-move/design.md)
- [ ] 演出を 1 つずつ足せる仕組みを作り、登場時の落下を足す
  1. 演出の仕組み（PR #493）
     - [_closed/pr-493-performance-mechanism/design.md](_closed/pr-493-performance-mechanism/design.md)
  2. 登場時の落下（PR #494、1 の上に積む）
     - [_closed/pr-494-performance-drop/design.md](_closed/pr-494-performance-drop/design.md)
