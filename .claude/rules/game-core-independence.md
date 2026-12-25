# ゲームの中核の独立

ゲームの処理の流れ（企図 → 実行 → 結果）、タイムラインのデータと GM の中で完結させる。\
component はデータを映すのみ。

- 中核（タイムライン・GM・結果の処理）: React・DOM に依存しない純粋関数・vanilla store
  - 時計を手で進めれば、Node（CLI）だけで最後まで動く
  - 確かめ方: React なしのテスト（シナリオを時計を手で進めて流す）
- 結果の処理: 実行に対する結果（進入の成否・衝突等）の決定・store の更新
  - 企図・実行そのものを拒まない。進入できないマスへの移動も、結果で返す
  - 機能ごとに GM へ登録する（[feature-addition-scope.md](feature-addition-scope.md)）
- component: store・タイムラインを読んで描くのみ
  - 持たない
    - 処理の進行（終了の見張り・次へ進める判断）
    - 処理のタイマー（`setTimeout`・`setInterval` で次の処理を起こす）
  - React 側の起点は Provider で GM を 1 回起動するのみ
- 入力（クリック・選択肢）: 決断。企図を足すのみ
  - 規則（選ばせない・確認を出す等）は、企図を足す前の決断の段階で作用させる
    - 企図した後に規則を介入させない
    - 拒否は既存の cancelable event（[event-ui-jurisdiction.md](event-ui-jurisdiction.md)）でよい
- 構想: [action-timeline](../../docs/concept/implementation/action-timeline/README.md)

## 未決

既存の rule との関係、GM の実装（issue #435）で決め、本 rule と各 rule へ反映する。

- 結果の処理の置き場: 機能追加で変えてよいもの（[feature-addition-scope.md](feature-addition-scope.md)）の例は、React の listener のまま

## 例

移動の終了。

- 悪い例: component の `useEffect` がタイムラインを見張り、移動の終了を store へ書く・次のマスへ進める
- 良い例
  - GM が企図の結果を確定し、結果の処理が store を更新する
  - 次のマスは、同じ actor の次の企図としてタイムラインが始める
  - component は store の位置・今のアクションを描く

## 理由

issue #435 の移動の終了（PR #448・#451）で、以下を component の hook に持たせた。

- 終了の伝達（`useEffectEndMoveOnMoveIntentEnd`）
- 自動移動（`useFollowPath`）
- 歩行の停止

「実装がコンポーネントに依存している」「CLI でも動作できるように」と訂正を受け、2 つの PR を close して計画し直した。\
タイムラインを使う機能（EN 切れ・救助等）を足すたびに、同じ判断が要るため明文化。
