# 実装計画（expedition のレスポンシブ対応）

- [ ] 補給中・補給完了のみ残る `bot-bubbles` の名前を見直す
  - EN スポットの使用・EN 切れの救助は選択肢パネルへ移した（PR #411）
  - (decision-records.md 2026-10-23 選択肢パネル / 選択肢パネルの event 設計)
- [ ] マスの情報・手数の履歴の padding を `md` 未満で 4px にする
  - (decision-records.md 2026-10-23 選択肢パネル)
- [ ] 状態表示・マスの情報・手数の履歴の表示・非表示を切り替える
  - 着手前に `event-binding-design` で設計する
  - (decision-records.md 2026-10-19 表示・非表示)
- [ ] 傾けた床での表示範囲の移動を検討する
  - (../issue-357-expedition/decision-records.md 2026-10-18 レスポンシブ)
  - (decision-records.md 2026-10-19 実行順序)
- [ ] `_choices` で player を `PLAYER_ACTOR_ID`（固定値）で参照するのをやめる
  - 固定値を使い続けるのは望ましくない（2026-11-09 PR #411 のレビュー）
  - `_events/_event-listeners` も同じ参照をしている
  - `pages/CLAUDE.md` の依存方向（`_stage-components` は context のみ）へ文言を足して許容はしない
