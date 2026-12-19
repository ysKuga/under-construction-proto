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
- [ ] 経路の提示中に外側のクリックでパネルを閉じた後、Esc で経路がキャンセルされない問題を検討・対応する
  - 独立した PR
  - 現状: expedition の `Default` story で観測。修正前からかは未確認（2026-11-07）
- [ ] 選択肢パネルが盤面の上部のマスに重なり、クリックできない問題を解消する
  - 現状: パネルの高さ 90px のうち下側が盤面の上部のマスを覆う（PR #407）
- [ ] デバッグ要素を 375px で画面に収める
  - デバッグ要素を、呼び出しボタン＋ポップオーバーにする（選択肢パネルと同じ形）
  - (decision-records.md 2026-12-14 デバッグパネル)
  - 現状: 🚩🪨… の行がはみ出し、ページ幅が 410px になる（2026-11-02 確認）
  - Esc で閉じる・ピン留めを、再レンダリングしない形で 3 つの PR に積む
    1. `393-debug-escape-01-push-key-layer`: `useKeyLayer` へ `pushKeyLayer` を足す（main ベース）
       - [_closed/pr-428-push-key-layer/design.md](_closed/pr-428-push-key-layer/design.md)
    2. `393-debug-escape-02-escape`: Esc で閉じる（`useCloseOnEscape`）
    3. `393-debug-escape-03-pin`: ピン留め（checkbox + `peer-checked:`）
    - (decision-records.md 2026-12-19 Esc・ピン留めの作り直し)
- [ ] EN 切れの救助のパネルを、EN 切れ演出の開始と同時に表示する
  - 独立した PR
  - 現状: 演出より先にパネルが表示される（2026-11-09）
  - デバッグで EN を 0 にした瞬間、パネルが表示されない（同期・デバッグパネル化の後に確認）
  - (decision-records.md 2026-11-09 救助パネルの表示時機)
- [ ] 設定・選択肢・デバッグのパネルの挙動と実装を揃える
  - 開きっぱなし（ピン留め）・Esc での閉じ等
  - 呼び出しボタンの挙動を含む
  - (decision-records.md 2026-12-19 パネルの表示領域)
- [ ] パネルの表示領域を検討する
  - 現状: パネルごとに固定の位置へ表示し、選択肢パネルがデバッグの呼び出しボタンを覆う
  - 案: パネル用の表示領域（`createPortal` 等）へ、開いた順に重ねる
  - (decision-records.md 2026-12-19 パネルの表示領域)
- [ ] 盤面全体の表示への切替を検討する
  - アイテム等
  - 後回し・別 issue も可
  - (decision-records.md 2026-10-19 実行順序)
