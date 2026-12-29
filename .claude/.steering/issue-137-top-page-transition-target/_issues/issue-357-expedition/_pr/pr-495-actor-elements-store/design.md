# actor の DOM を持つ store を追加する

PR: #495（親: #357）

## 目的

actors store を、actor の情報と、表示に使う DOM とに分ける。\
本 PR では、DOM を持つ store（`actor-elements`）を作る。

## 背景・制約

- actors store は、ゲームの状態（位置・今のアクション等）と、表示に使う DOM（オーバーレイのアンカー・コンテナ）を両方持つ
  - 試作の stage-07 で作った store を、hex-stage のコピー時にそのまま引き継いだため
- 演出（PR #493）で動かす本体の DOM も、この store へ足す予定
- 本 PR は作成のみ。適用は次の PR で行う

## 懸念・リスク

- なし
