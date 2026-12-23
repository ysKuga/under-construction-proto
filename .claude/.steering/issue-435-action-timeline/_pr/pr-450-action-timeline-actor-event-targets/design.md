# actor の EventTarget を actors store で持つ

PR: #450（親: #435）

## 目的

player の bot と共有する EventTarget を、実装の配線でなくデータで決める。

- 挙動は変えない
- #447 と #448 の間に積む

## 背景・制約

- #447 の時点の配線
  - useStage が `{ [PLAYER_ACTOR_ID]: actorEventTarget }` を作り、HexStage → ActorsLayer → Actor へ props で渡す
  - EventTarget は `PlayerActorEventTargetProvider` が生成する
  - どの actor が player の EventTarget を使うかが、useStage の実装に依存する
- actors store は actorId ごとのデータ（位置・移動種別・オーバーレイの DOM）を既に持つ（[actors store](../../../../../src/components/pages/expedition/_stage-components/hex-stage/_stores/actors/types.ts)）
- proto-03 は対象外（共有の HexStage でなく `Stage07` を使う）

## 懸念・リスク

- 変更ファイル数がコード 16 で上限（10）を超える
  - Provider を `_hooks` へ移したことによる import の付け替え 5 か所を含む
