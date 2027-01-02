# 動きを減らす設定の扱い

アニメーション・演出、OS の「動きを減らす」設定（`prefers-reduced-motion`）でも動かす。\
対象は全ページ・共通の部品。

- 既定で書かない
  - `@media (prefers-reduced-motion: reduce)` での停止・即時の切替
  - Tailwind の `motion-reduce:`・`motion-safe:`
  - `matchMedia('(prefers-reduced-motion: reduce)')` での分岐
- 設定でも動かす旨、JSDoc へ 1 行書く
  - 対象: 新規・改修する演出、移動のアニメーション
  - 対象外: hover の色の変化等、小さい変化
  - 例: `動きを減らす設定（prefers-reduced-motion）でも動かす`
- 止める・即時に切り替えたい場合、着手前にユーザーへ確認する

## 「動きが確認できない」と言われた時

止める指定が残っていないか、最初に見る。

- ユーザーの端末、この設定が有効（2027-01 時点）
- 確かめ方: DevTools の Console で `matchMedia('(prefers-reduced-motion: reduce)').matches`

## 未対応

- 共通のパネル（`src/components/ui/panel/_components/panel/index.tsx`）の重なり順の移動
  - `motion-reduce:transition-none` で即時に切り替えている

## 理由

止める形で実装した後に「動かす」へ改めた例が 3 回続いた。

- expedition の演出: PR #493 → #494
- 視点の移動: PR #544 → #547
- お知らせの帯: PR #554
  - 光の筋・フェードアウトを止めていたため、ユーザーの端末で動きを確認できなかった
