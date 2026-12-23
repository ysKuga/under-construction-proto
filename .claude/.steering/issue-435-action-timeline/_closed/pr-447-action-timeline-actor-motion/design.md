# 歩行・向きの判断を actor へ移す

PR: #447（親: #435）

## 目的

指示を受けたアクション（歩く・止まる・向く）を、actor 自身が行う形にする。\
07（移動の終了を GM の時刻で決める）で、actor が GM の企図の終了を受けて止まれるようにする下準備。

- 挙動は変えない
- player 専用の component は作らない。全 actor を同じ `Actor` component で描き、player かどうかは actorId とデータで決める

## 背景・制約

- 現状の分担（[hex-stage](../../../../../src/components/pages/expedition/_stage-components/hex-stage/index.tsx)）
  - HexStage: 歩行の開始・停止（`walking`/`walkingReset`）・向き（`face`）の判断と送信、warp の時の向き
  - ActorsLayer: player の bot・位置を決める div・セルへの到達の判定・`transitionend` の通知。mob は静止した bot のみ
  - 移動の指示は actors store の `moveActor`（位置の更新）で伝わる
- 構想: [action-timeline](../../../../../docs/concept/implementation/action-timeline/README.md)
- mob は hex-stage の story にのみいる（expedition 本体にはいない）

## 構成

- 置き場: `hex-stage/_components/actors-layer/_components/actor/`（向き・歩行の hook は配下の `_hooks/use-motion-on-move.ts`）
- ActorsLayer は store の全 actor を `Actor` で並べるのみ
- `Actor` が自分の actorId について持つもの
  - bot・位置を決める div（warp なら transition 0ms）
  - セルへの到達の判定（`useEffectCellReach`）・吹き出しの位置の基準の登録
  - store の自分の位置の変化で向き（`face`）を出し、歩行を始める。warp なら歩かず、隣接マスへ向く
  - 自分の `transitionend` で歩行を止め、`onArrived(actorId)` で知らせる
- HexStage
  - props `actorEventTarget` を actorId ごとの表（`actorEventTargets`）にし、各 `Actor` へ自分の分を渡す
  - `onArrived(actorId)` は player の時のみ `HexStage-move-stop`・自動移動の終了に使う
- mob も player と同じ action・操作を持つ（データで分けない）

## 懸念・リスク

- 向きの算出を位置の変化から行うため、`useHexMove` の `onFacingChange` と同じ結果になるか確認が要る
- story の mob が操作に反応するようになる
- 歩行の開始・向きの変更が、移動の命令の直後から、store の位置の変化を受けた次の描画へ遅れる
- 自動移動の途中停止（EN 切れ等）で歩行を止める時機が、止まった判断の時点から直前のマスの `transitionend` へ変わる
- 自動移動の途中で `transitionend` が次のマスへ進むタイマーより先に来た場合、歩行が一度止まりうる
- 変更ファイル数が 10 を超える（コード 12）
  - `actorEventTargets` の参照の固定に `useStage`（`index.hooks.ts`・`index.types.ts`）の変更が要る
