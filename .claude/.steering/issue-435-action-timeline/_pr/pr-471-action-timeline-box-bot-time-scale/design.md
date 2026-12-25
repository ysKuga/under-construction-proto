# box-bot の動きの速さを変えられるようにする

PR: #471（親: #435、#470 の上に積む）

## 目的

box-bot の動きの進む速さを `timeScale` で変えられるようにする。

## 背景・制約

- 時計の `timeScale` に、画面の歩行も従わせるため（親 decision-records.md 2026-12-25）
- 停止（0）: 歩行の途中でも、その姿勢のまま止まる。戻すと続きから動く
- 動きの途中で変えても、その場で効く
- 本 PR は box-bot と確認用の story のみ。HexStage・expedition への適用は次の PR

## 懸念・リスク

- 対象は expedition で使う 5 つの動き（walking・walkingReset・face・armToggle・energyOut）
  - bodyBobbing は脚の角度に連動するため、walking に合わせて変わる
  - 他の動き（jump・fall 等）は等倍のまま
