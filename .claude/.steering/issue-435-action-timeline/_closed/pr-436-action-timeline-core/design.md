# GM の中核

PR: #436（親: #435）

## 目的

企図を時間で進める最小の中核を作る。

- 企図: 段階ごとの所要時間を持つ
- 時刻を進めると、所要時間の経過で段階が進み、遷移を記録へ残す
- React に依存しない純粋関数とテストのみ

## 背景・制約

- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)
- 段階: [action-phase](../../../../../docs/concept/ideas/action-phase.md) の 5 段階
- 対象外（後続で検討）
  - 規則（企図同士の相互作用）・中止・差替え・`interruptibleUntil`
  - 戦闘の判断・結果の分岐
  - actor ごとの企図の順番待ち
- 画面への組込み・時計（game-clock）との接続は後続の PR
- 時刻は数値で受ける。単位・進め方は時計の PR で決める

## 懸念・リスク

- 規則を後から足す際、記録・企図の型の変更が要る可能性
