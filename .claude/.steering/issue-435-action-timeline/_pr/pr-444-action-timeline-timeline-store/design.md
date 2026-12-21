# タイムラインの store

PR: #444（親: #435）

## 目的

企図のタイムラインを store として持ち、ゲーム内の時計の時刻で進める。

- 企図の追加: 時計の現在時刻から始める
- 進行: 時計の時刻の変化に合わせて `advanceTimeline` を呼ぶ
- 記録: 終えた段階を追記のみで持つ
- 機能の作成と確認用の story のみ。expedition への適用は後続の PR

## 背景・制約

- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)
- 中核（`addIntent`・`advanceTimeline`）・時計（`createGameClockStore`）は作成済み
  - 置き場: [action-timeline](../../../../../src/features/action-timeline)
- store の更新は段階の遷移時のみ（[docs/performance](../../../../../docs/performance/README.md)）
  - 時計は毎フレーム進むが、段階が終わらないフレームでは store を更新しない
- 対象外（後続の PR）
  - expedition への適用・移動の企図化
  - 規則（企図の中止・差替え等）

## 懸念・リスク

- 段階の遷移のないフレームで更新しないため、store の `now` は最後の遷移の時刻に留まる
  - 企図の追加は、追加時の時刻まで進めてから行う
- 時計の時刻が戻る場合（リセット等）の扱いは未定
