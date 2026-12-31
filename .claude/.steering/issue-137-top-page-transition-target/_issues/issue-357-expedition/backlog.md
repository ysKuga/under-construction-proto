# 実装計画（find-path の本実装 expedition への移行）

- [ ] マップを見回す UI（双眼鏡のアイコンと 8 方向の矢印）を足す
  - (decision-records.md 2027-01-01 マップの見回し)
  - 01: `HexStage` のカメラへ、視点をずらす命令を足す（PR #544）
    - [_closed/pr-544-camera-pan/design.md](_closed/pr-544-camera-pan/design.md)
  - 02: パネルのアイコンの列へ、パネルを持たないボタンを足す（PR #545）
    - [_closed/pr-545-panel-area-button/design.md](_closed/pr-545-panel-area-button/design.md)
  - 03: expedition へ双眼鏡と矢印を足す（PR #546）
    - [_closed/pr-546-look-around/design.md](_closed/pr-546-look-around/design.md)
  - 04: 見回せる範囲を表示中のマスに合わせ、視点をゆっくり動かす（PR #547）
    - [_closed/pr-547-look-around-visible-area/design.md](_closed/pr-547-look-around-visible-area/design.md)
- [ ] 系列外からの直接 import を共通置き場経由へ改める（任意、着手予定なし）
  - 現状: `expedition/_prototypes` の proto-01/02/03・`_stores` → stage-06/07・time-control-03、stage-07 → time-control-03/types
  - 昇格候補の筆頭: `time-control-03/types`（4 か所から参照）
  - (decision-records.md 2026-10-17 import 方針)
