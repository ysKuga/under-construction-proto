# expedition の移動の企図

PR: #445（親: #435）

## 目的

タイムラインの store を expedition へ置き、1 マスの移動を企図として載せる。\
GM が所要時間で決める終了時刻と、演出の到着（`HexStage-move-stop`）を並べて見て、移動を所要時間で終える方針が演出と揃うか確かめる。

- 観察のみ。移動・演出の挙動は変えない
- 確認結果で、後続の PR（移動の終了を GM の時刻で決める）の範囲を見直す

## 背景・制約

- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)「未決」の移動を企図へ移す手順
- タイムラインの store: (../../_closed/pr-444-action-timeline-timeline-store/design.md)
- 時計: expedition の `_stores/game-clock`（#441）。expedition に時計のリセットは無い
- 移動の通知（[hex-stage](../../../../../src/components/pages/expedition/_stage-components/hex-stage/index.tsx)）
  - `HexStage-move-start`: 1 マスの移動の開始ごと
  - `HexStage-move-stop`: 停止時のみ。自動移動（follow-path）では経路の終わりでのみ出る
- 1 マスの所要時間: display-settings の `moveDurationMs`
- 企図の追加は event の listener で行う（共有の部品へ props を足さない）

## 懸念・リスク

- 自動移動の途中のマスは到着の通知が無く、マスごとの比較ができない
  - 経路の最後のマスの企図の終了と `HexStage-move-stop` を比べる
- `timeScale` の変更は演出の再生速度へ反映されない。等倍以外では食い違う前提で見る
