# 移動の終了を GM の企図の終了で決める

PR: #448（親: #435）

## 目的

1 マスの移動の終了を、画面の移動（`transitionend`）でなく GM の移動の企図の終了で決める。

- 画面の移動は見た目のみ。描画の待ちの分遅れて追いつく
- 3 つに分けた PR の 1 つ目（2: 移動中のクリックの拒否、3: `MoveTimingReadout` の比較の切替え）

## 背景・制約

- 現状
  - 移動の企図は `HexStage-move-start` で載せるのみ（観察用、[use-add-move-intent-on-move](../../../../../src/components/pages/expedition/_contents/stage-section/_contents/stage/_hooks/use-add-move-intent-on-move.ts)）
  - 移動の終了は `Actor` の `transitionend` → `onArrived` → HexStage の `HexStage-move-stop`・自動移動の次のマス
- `timeScale` が等倍でない時の画面の移動の速さは扱わない

## 構成

- actors store に actor ごとの「移動中」の項目を置く
- expedition 側の listener が、GM の移動の企図の終了で項目を外す
- `Actor`: 項目が外れたのを見て歩行を止める
- HexStage: 項目が外れたのを見て `HexStage-move-stop` を出し、自動移動の次のマスへ進む
- `HexStageHandle.endMove(actorId)` は不採用

## 懸念・リスク

- `HexStage-move-stop` を直接出すテスト（`use-reset-to-checkpoint-event-listener`・`use-energy-out-after-stop`）の前提が変わりうる
- hex-stage の story（expedition の GM なし）で、「移動中」を外す役が要る
