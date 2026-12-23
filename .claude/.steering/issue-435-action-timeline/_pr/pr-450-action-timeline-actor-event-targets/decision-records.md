# 決定事項（actor の EventTarget を actors store で持つ）

## 2026-12-23

- actors store に actorId ごとの `eventTargets` を持たせる
  - 生成: 初期配置・`spawnActor`。削除: `despawnActor`
  - 同じ actorId の `spawnActor` では引き継ぐ（購読済みの側を切らないため）
  - 却下: actorId → EventTarget の表を Context で配る案（store に actor のデータが既に集まっているため）
- `PlayerActorEventTargetProvider` を削除し、`_hooks/use-player-actor-event-target.ts`（store を player の actorId で引く）へ置き換える
- 実装・確認を先に済ませ、その後に PR を作って #447 と #448 の間へ挟む（ユーザーの指示）
- 変更前からの命名（`const actorEventTarget = usePlayerActorEventTarget()` の 2 か所）は直さない
