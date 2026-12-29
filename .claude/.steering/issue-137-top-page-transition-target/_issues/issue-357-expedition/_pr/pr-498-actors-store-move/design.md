# actors store を expedition の store へ移す

PR: #498（親: #357）

## 目的

actors store を、hex-stage 配下から expedition の `_stores/` へ移す。

## 背景・制約

- actors store はゲームの状態（位置・今のアクション）で、移動・EN 切れの処理が書き換える
  - 他のゲームの状態（EN・タイムライン等）は expedition の `_stores/` にある
- 中身・見た目・挙動は変えない。import の付替えのみ
  - 変更ファイル数の上限（10）の超過は合意済み

## 懸念・リスク

- hex-stage が expedition の store を参照する
  - 別のページで使う時は、actor の情報の渡し方を見直す
