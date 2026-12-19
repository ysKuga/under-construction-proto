# 実装計画（useKeyLayer へ層を命令的に積む pushKeyLayer を足す）

- [ ] `pushKeyLayer(key, handler)` を足し、層を外す関数を返す
  - `useKeyLayer` の effect も `pushKeyLayer` で積む
- [ ] テストを足す
  - 呼んだ時点で最上位に積まれる
  - 戻り値で外れる
