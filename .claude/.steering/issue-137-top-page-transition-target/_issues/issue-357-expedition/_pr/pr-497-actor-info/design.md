# actors store で actor ごとの情報をまとめて持つ

PR: #497（親: #357）

## 目的

actors store の `actors` を、現在セルのみでなく actor ごとの情報（現在セル・今のアクション・移動種別・EventTarget）にする。

## 背景・制約

- 変更前は、項目ごとに actorId で引く map（`actors`・`currentActions`・`moveKinds`・`eventTargets`）が並んでいた
- 見た目・挙動は変えない
- 型の変更のため、途中で分けると型チェックが通らない
  - 変更ファイル数の上限（10）の超過は合意済み

## 懸念・リスク

- 配置されていない actor の情報を読むと、`undefined` でなく例外になる
  - `despawnActor` を呼ぶ箇所は現状無い
