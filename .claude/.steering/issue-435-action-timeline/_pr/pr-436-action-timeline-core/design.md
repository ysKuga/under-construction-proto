# GM の中核

PR: #436（親: #435）

## 目的

企図のタイムラインを時間順に裁定する GM の中核を作る。

- React に依存しない純粋関数（時刻まで進め、新しい状態と確定した出来事を返す）
- 企図・記録・規則の型
- 戦闘の例（A 20pt・B 30pt、A の命中で B の攻撃を中止）をテストにする

## 背景・制約

- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)
- 段階: [action-phase](../../../../../docs/concept/ideas/action-phase.md) の 5 段階・`interruptibleUntil`
- 画面への組込み・時計（game-clock）との接続は後続の PR
- 時刻は数値で受ける。単位・進め方は時計の PR で決める

## 懸念・リスク

- 同時刻・拮抗時の結果は未決。本 PR では同時刻の処理順を決めるのみに留める
