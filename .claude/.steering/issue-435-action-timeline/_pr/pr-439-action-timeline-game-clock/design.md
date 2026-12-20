# expedition への game-clock の導入

PR: #439（親: #435）

## 目的

expedition にゲーム内の時刻を進める時計を置き、GM の中核から時刻を受けられるようにする。

- 時計: time-control の game-clock（`timeScale` による加速・減速・ポーズ）
- 最初の PR は、目的を満たす最も単純な形にする

## 背景・制約

- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)「未決」の導入範囲
- 時計の前例: [time-control-03](../../../../../src/prototypes/time-control/time-control-03/README.md) の `game-clock-store`
- GM の中核: [action-timeline](../../../../../src/features/action-timeline)（PR #436）
  - 時刻は数値で受ける。単位・進め方は本 PR で決める
- 現状 expedition は時計未導入
  - EN スポットの補給は rxjs の `interval` で暫定
- 対象外（後続の PR）
  - EN 切れの演出の GM への移行
  - 移動を企図へ移す手順
  - `timeScale` の演出の再生速度への反映

## 懸念・リスク

- 移動の時間管理（`CELL_TRANSITION_MS` 等）へ手が入る可能性
- 変更ファイルが 10 を超える場合、さらに PR を分ける
