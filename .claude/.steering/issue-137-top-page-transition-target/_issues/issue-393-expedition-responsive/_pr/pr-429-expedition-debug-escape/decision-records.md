# 決定事項（デバッグ要素を Esc で閉じる）

- 2026-12-19（PR の範囲）: Esc で閉じる部分のみ。ピン留めは `393-debug-escape-03-pin` へ回す
  - (../../decision-records.md 2026-12-19 Esc・ピン留めの作り直し)
- 2026-12-19（hook 名）: effect だけの hook のため `useEffectCloseOnEscape`（react/hooks.md「useEffect」）
  - choice-panel の `useCloseOnEscape` は `useKeyLayer` も呼ぶため前例にしない
- 2026-12-19（確認）: 後に開いた方が先に Esc で閉じる・閉じた後は下の層へ渡る（1280px・375px、story-verifier）
  - アンマウント時に層を外すことはテストで確認
