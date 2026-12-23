# 決定事項（移動の終了を GM の企図の終了で決める）

- 2026-12-23（伝え方）: GM の企図の終了を actors store の「移動中」の項目で伝える
  - `HexStageHandle.endMove` は不採用
  - (../../decision-records.md 2026-12-23)
- 2026-12-23（範囲）: 本 PR は項目・listener・story の外す役まで。`Actor`・HexStage の切替えは次の PR
  - 変更ファイルが約 16 の見込みのため分けた
- 2026-12-23（次の PR の方針）
  - 自動移動はタイマーをやめ、項目が外れた時に次のマスへ進む（1 マス = 1 企図）
  - `Actor` は外れた時、microtask の後に読み直し、まだ外れていれば歩行を止める
    - 次のマスへの移動が同じ処理の中で項目を付け直すため
- 2026-12-23（story の外す役）: GM を置かず、`HexStage-move-start` から `moveDurationMs` 後に外す
