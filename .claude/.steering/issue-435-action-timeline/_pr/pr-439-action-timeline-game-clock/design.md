# ゲーム内の時計

PR: #439（親: #435）

## 目的

ゲーム内の時刻を進める時計を作り、確認用の story で動きを確かめる。

- 時刻: 実時間 × `timeScale` で毎フレーム進める
  - スローモーション（`timeScale` < 1）・加速（> 1）・停止（0、選択の入力中等）
- 時刻の単位は ms。秒・分は表示時に換算する
- 機能の作成のみ。expedition への適用は後続の PR

## 背景・制約

- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)「未決」の導入範囲
- 時計の前例: [time-control-03](../../../../../src/prototypes/time-control/time-control-03/README.md) の `game-clock-store`
  - 時刻は tick の記録時のみ進む。`timeScale` は auto 進行の tick の消化にのみ効く
  - 本実装から prototypes を import しない。新しく作る
- 置き場: [action-timeline](../../../../../src/features/action-timeline)（GM の中核と同じ）
- 対象外（後続の PR）
  - expedition への適用
  - `timeScale` の演出の再生速度への反映（移動を企図へ移す時に扱う）
  - EN スポットの補給（rxjs の `interval`）の置き換え

## 懸念・リスク

- タブの非表示中は requestAnimationFrame が止まり、復帰時の 1 フレームの経過が大きくなる
