# 決定事項（復帰の演出中は経路の「実行」を受け付けない）

- 2026-12-25（判定の置き場）: 復帰に限らず、player の企図の進行中かどうかで判定する
  - 隣のマスのクリックと同じ判定にし、`isActorBusy`（`src/features/action-timeline`）へまとめる
- 2026-12-25（event での拒否にしない）: `Expedition-execute-path` の listener でなく、実行の処理の中で判定する
  - listener はタイムラインの Provider の外側にあり、揃えるには Provider の入れ替えが要るため
  - 隣のマスのクリックの判定（`useAddMoveIntent`）と同じ置き方
