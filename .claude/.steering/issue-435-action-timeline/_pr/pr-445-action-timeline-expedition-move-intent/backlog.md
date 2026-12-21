# 実装計画（expedition の移動の企図）

- [ ] タイムラインの store を expedition へ置く（時計で進める）
- [ ] `HexStage-move-start` で `move` 企図（所要時間 `moveDurationMs`）を足す listener
- [ ] デバッグ要素で、最後の `move` 企図の終了時刻と `HexStage-move-stop` の時刻を並べて表示する
- [ ] 1 マス・自動移動・`moveDurationMs` の変更で差を観察し、親 backlog の後続を見直す
