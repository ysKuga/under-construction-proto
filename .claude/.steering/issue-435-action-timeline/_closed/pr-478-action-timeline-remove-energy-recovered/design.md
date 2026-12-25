# 購読元が無くなった Energy-recovered を削除する

PR: #478（親: #435、#477 の上に積む）

## 目的

- 購読元が無くなった `Energy-recovered` を削除する
- 構想文書（action-timeline）の EN 切れの例を、実装に合わせる

## 背景・制約

- 挙動は変えない
- `Energy-depleted` は、目標設定のキャンセル・手数の履歴の記録が購読するため残す

## 懸念・リスク

- なし（`_prototypes` は自前の写しを使い、影響しない）
