# 決定事項（ゲーム内の時計）

- 2026-12-20（着手）: #436 のマージ後、main ベースで作成
- 2026-12-20（時計の形）: 実時間 × `timeScale` で毎フレーム時刻を進める時計を新しく作る
  - time-control-03 の `game-clock-store` は記録時のみ時刻が進むため、そのまま使わない
  - 置き場: `src/features/action-timeline/`
- 2026-12-20（範囲）: 本 PR は機能の作成と確認用の story のみ
  - expedition への適用は別 PR（機能の作成と適用を混ぜない）
  - 演出の再生速度への反映は、移動を企図へ移す時に扱う
- 2026-12-20（実装）: store・hook・確認用の story を追加し、story-verifier で全項目 OK
  - 機能直下の `_hooks/` を新設（`index.ts` から外へ公開する hook のため）
