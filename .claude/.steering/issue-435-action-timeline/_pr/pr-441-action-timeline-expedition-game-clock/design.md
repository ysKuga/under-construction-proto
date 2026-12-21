# expedition への時計の適用

PR: #441（親: #435）

## 目的

ゲーム内の時計（#439）を expedition へ置き、時間経過を時計の時刻で進める。

- 時計を expedition の store として置き、毎フレーム進める
- EN スポットの補給を、rxjs の `interval` から時計の時刻で進める形へ置き換える
- デバッグ要素に進行速度の切替を置く
  - 停止・スロー・等倍・加速

## 背景・制約

- 時計: [action-timeline](../../../../../src/features/action-timeline)（`createGameClockStore`・`useEffectRunGameClock`）
- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)
- 置き換え対象: [use-energy-spot-use-event-listener](../../../../../src/components/pages/expedition/_contents/stage-section/_contents/stage/_hooks/use-energy-spot-use-event-listener.ts)
  - time-control 導入までの暫定として `interval` で持っていた
- 切替の置き場: [debug-panel](../../../../../src/components/pages/expedition/_components/debug-panel)
- 対象外（後続の PR）
  - `timeScale` の演出の再生速度への反映（移動を企図へ移す時に扱う）
  - EN 切れの演出の GM への移動

## 懸念・リスク

- 移動・演出は実時間のまま。停止・加速中、補給と移動の時間の進み方が食い違う
