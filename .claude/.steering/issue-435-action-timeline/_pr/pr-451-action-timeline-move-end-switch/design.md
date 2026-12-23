# 移動の終了を移動中の項目の監視へ切り替える

PR: #451（親: #435）

## 目的

`Actor`・HexStage・`useFollowPath` の 1 マスの移動の終了を、画面の移動（`transitionend`）から actors store の「移動中」の項目が外れたことへ切り替える。

- 4 つに分けた PR の 2 つ目（1: 項目と GM の listener、#448）

## 背景・制約

- 項目は `moveActor`（`move`）で付き、expedition では GM の移動の企図の終了で外れる（#448）
- 現状
  - [Actor](../../../../../src/components/pages/expedition/_stage-components/hex-stage/_components/actors-layer/_components/actor/index.tsx): `transitionend` で歩行を止め、`onArrived` で知らせる
  - [HexStage](../../../../../src/components/pages/expedition/_stage-components/hex-stage/index.tsx): `onArrived` で `HexStage-move-stop` を出す
  - [useFollowPath](../../../../../src/components/pages/expedition/_stage-components/hex-stage/_hooks/use-follow-path.ts): `moveDurationMs` 間隔のタイマーで次のマスへ進む
- `timeScale` が等倍でない時の画面の移動の速さは扱わない

## 構成

- `Actor`: 項目が外れたら、microtask の後に読み直し、まだ外れていれば歩行を止める
  - 自動移動では、外れた直後に同じ処理の中で次のマスへ進み、項目が付き直すため
- HexStage: player の項目が外れたら、自動移動の次のマスへ進む。自動移動でなければ `HexStage-move-stop` を出す
- `useFollowPath`: タイマーをやめ、HexStage からの終了の通知で次のマスへ進む（1 マス = 1 企図）
- `onArrived`（`Actor`・`ActorsLayer`）は除く

## 懸念・リスク

- `HexStage-move-stop` を直接出すテスト（`use-reset-to-checkpoint-event-listener`・`use-energy-out-after-stop`）の前提が変わりうる
- 時計が止まると（`timeScale` 0）、移動が終わらない
