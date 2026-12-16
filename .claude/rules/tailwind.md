# Tailwind のクラス指定

長いクラス指定、1 本の文字列にせず `cn`（`@/utils/cn`）へグループごとの文字列で渡す。

```ts
export const SLIDER_LABEL_CLASS_NAME = cn(
  // 共通: 親の幅を使い切る grid
  'grid w-full items-center gap-x-2',
  // md 未満: 上の段に見出し | 値
  'grid-cols-[minmax(0,1fr)_auto]',
  // md 以上: 1 行に見出し 10em | バー 160px | 値
  'md:grid-cols-[10em_160px_auto]',
  // md 未満のバー: 下の段で 2 列をまたぎ、枠の幅に合わせる
  '[&>input]:col-span-2 [&>input]:row-start-2',
  // md 以上のバー: 1 行目の 2 列目へ戻す
  'md:[&>input]:col-span-1 md:[&>input]:col-start-2 md:[&>input]:row-start-1',
)
```

## グループ

- `cn` の引数 1 つに、コメント 1 つ
- 引数の単位: 「どの要素に効くか」×「いつ効くか」の組み合わせ
  - どの要素: 自身・子（`[&>input]` 等）
  - いつ: 共通・ブレークポイント（`md:` 等）・状態（`hover:` 等）
  - 同じ組が長い場合、関心ごとに引数を分けてよい
    - 関心: 見た目（枠・色・余白）・配置・anchor・既定の打消し・クリック（pointer-events）・位置・高さ 等
    - コメント: `共通（見た目）: …` の形。括弧の前は組（いつ・どの要素）、括弧内は関心
    - 分けた引数は同じ組の中で続けて並べ、別の組と混ぜない
    - 目安: 1 引数の文字列が 1 行（oxfmt の折返し幅）に収まらない
- 並び順
  1. どの要素でまとめる（自身 → 子）
  2. その中を、いつの順（共通 → 狭い幅 → 広い幅）

## 不要なクラスを足さない

既定の挙動で足りる指定、足さない。

- 例: grid の子の `w-full`
  - 既定（`justify-self: normal`）でセルの幅へ広がる
  - range の `<input>` も同様（PR #417 の分割で実ブラウザ確認）
- 足すか迷う場合、外した状態を `story-verifier` で確認する（[CLAUDE.md](../../CLAUDE.md)「実ブラウザ動作確認」）

## 使わない書き方

- 配列の `.join(' ')`: ESLint（`eslint-plugin-tailwindcss`）・エディタの補完が中身を見られない
- 実行時のクラス名の組立（`` `[&>input]:${c}` `` 等）: CSS が生成されない
  - Tailwind はソース中の完全なクラス名のみ拾う
  - ts-pattern 等での組立も同じ
- Tailwind で書きにくいセレクター（兄弟・子孫等）: vanilla-extract を使う（[docs/package/styling/@vanilla-extract/css](../../docs/package/styling/@vanilla-extract/css/README.md)）

## 未対応

- ESLint の `settings.tailwindcss.callees`・VSCode の補完の設定へ `cn` 未登録
  - `cn` の中身、現状 lint（並び順・未知のクラス）の対象外

## 理由

PR #417 の分割（スライダーを 2 段にするクラス）で、1 本の文字列のクラス指定を `cn` へ書き換えた。\
グループの切り方を 3 回直した。

- 根拠なく分けた → コメントの単位へ
- 自身と `[&>input]` を同じ引数に混ぜた → 分けた
- いつ効くかで並べた → どの要素でまとめる順へ

PR #417 の分割（デバッグ要素のポップオーバー化）で、`共通` の 1 引数が長くなった。\
組（どの要素 × いつ）だけでは分けられず、関心ごとに分けた。
