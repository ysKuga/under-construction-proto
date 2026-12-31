# トップページへの適用と遷移

PR: #528（親: #524）

## 目的

トップページの bot を 3 回クリックすると、足元の穴へ落ちて `/expedition` へ遷移するようにする。

## 背景・制約

- 部品は作成済み
  - 輪と穴: [../../_closed/pr-527-foot-hole/design.md](../../_closed/pr-527-foot-hole/design.md)
  - bot の落下: [../../_closed/pr-526-bot-drop/design.md](../../_closed/pr-526-bot-drop/design.md)
- 必要な回数・穴が開くまでの間は定数にする

## 懸念・リスク

- bot の上から始めたドラッグ（回転）も、1 回のクリックとして数える
  - 跳ねる動きが、押した時点で始まるため
