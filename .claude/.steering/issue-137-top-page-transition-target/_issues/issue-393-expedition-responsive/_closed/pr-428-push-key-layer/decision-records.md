# 決定事項（useKeyLayer へ層を命令的に積む pushKeyLayer を足す）

- 2026-12-19（API の形）: hook でない関数 `pushKeyLayer(key, handler): () => void` を export する
  - 理由: DOM の event handler から呼ぶため。積み順はレンダー・effect の順に左右されない
  - handler は呼ぶ側で固定する（差替えは `useKeyLayer` の `handlerRef` 側の役割）
