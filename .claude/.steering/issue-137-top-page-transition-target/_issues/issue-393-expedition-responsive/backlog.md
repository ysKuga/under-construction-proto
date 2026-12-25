# 実装計画（expedition のレスポンシブ対応）

- [ ] bot のいるマスのクリックで選択肢パネルを開閉する
  1. 選択肢パネルへ開閉の命令を足す（PR #482）
     - [_closed/pr-482-expedition-choice-panel-toggle/design.md](_closed/pr-482-expedition-choice-panel-toggle/design.md)
  2. 現在マスのクリックの event を足してつなぎ、カーソルを変える（PR #483）
     - [_closed/pr-483-expedition-current-cell-click/design.md](_closed/pr-483-expedition-current-cell-click/design.md)
  - (decision-records.md 2026-12-26 bot のマスのクリック)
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
- [ ] 経路の提示中に外側のクリックでパネルを閉じた後、Esc で経路がキャンセルされない問題を検討・対応する
  - 独立した PR
  - 現状: expedition の `Default` story で観測。修正前からかは未確認（2026-11-07）
- [ ] 選択肢パネルが盤面の上部のマスに重なり、クリックできない問題を解消する
  - 現状: パネルの高さ 90px のうち下側が盤面の上部のマスを覆う（PR #407）
- [ ] 設定・選択肢・デバッグのパネルの挙動と実装を揃える
  - 開きっぱなし（ピン留め）・Esc での閉じ等
  - 呼び出しボタンの挙動を含む
  - デバッグ要素のスライダーを離した時に、選択肢パネルが閉じる問題を含む
    - 現状: EN を 0 にしたまま約 300ms 以上押し続けて離すと閉じる（PR #434 で再現）
  - (decision-records.md 2026-12-19 パネルの表示領域)
- [ ] パネルの表示領域を検討する
  - 現状: パネルごとに固定の位置へ表示し、選択肢パネルがデバッグの呼び出しボタンを覆う
  - 案: パネル用の表示領域（`createPortal` 等）へ、開いた順に重ねる
  - (decision-records.md 2026-12-19 パネルの表示領域)
