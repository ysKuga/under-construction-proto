# actor の DOM を actors store から分ける

PR: #496（親: #357）

## 目的

オーバーレイのアンカー・コンテナの DOM を、actors store から actor-elements store へ移す。

## 背景・制約

- actor-elements store は 1 つ前の PR（#495）で作成済み
- 見た目・挙動は変えない

## 懸念・リスク

- なし
