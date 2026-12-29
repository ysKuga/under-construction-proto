# expedition の表示時に bot が落ちてくる演出を追加する

PR: #494（親: #357）

## 目的

expedition の表示時（リセット後を含む）に、player の bot がブラウザの画面の上から落ちてくるようにする。

## 背景・制約

- 演出の仕組みに載せる
  - [../pr-493-performance-mechanism/design.md](../pr-493-performance-mechanism/design.md)
- 落とす対象は player の bot のみ
- 落下の間はステージを操作できない
- 動きを減らす設定（Windows の「アニメーション効果」オフ等）では落とさず、最初から操作できる

## 懸念・リスク

- 影は bot と同じ Canvas にあるため、bot と一緒に落ちる
- 床が表示領域より上まで広がる配置では、落下中に開ける帯の中へ床が見える可能性がある
  - 今の story では起きない
