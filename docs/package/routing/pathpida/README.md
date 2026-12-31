# pathpida

<https://github.com/aspida/pathpida>

## 概要

`src/app/` 配下のページから、型付きのパス(`src/utils/$path.ts` の `pagesPath`)を生成する。

- ページ内リンク・遷移先は、文字列で直書きせず `pagesPath` を使う
- `$path.ts` は生成物
  - 手で編集せず、再生成してコミットする

## 再生成

- `yarn generate:path`: 1 回だけ生成する
  - ページ・`Query` 型の追加や変更の後に実行する
- `yarn dev`: `dev:path` が監視し、変更の度に生成する
- `yarn build`: ビルドの前に生成する

## 使い方

`$url()` の戻り値の `.path`(文字列)を使う。

```ts
router.push(pagesPath.expedition.$url().path)
```

- App Router の `router.push` は文字列のみ受け取るため
- `Link` の `href` も同じ書き方に揃える

## Query の型

`page.tsx` で `Query`(必須)または `OptionalQuery`(省略可)を export すると、`$url()` の引数に型が付く。

```ts
// src/app/xxx/page.tsx
export type Query = { limit: number; label?: string }

// 使う側
pagesPath.xxx.$url({ query: { limit: 10 } }).path // '/xxx?limit=10'
```

- `export type Query = ...` か `export interface Query` の形で書く
  - `export type { Query } from '...'` は検出されない
  - 別ファイルの型を使う場合、import してから `export type Query = ...` へ代入する
- 値のない項目は、キーごと省く
  - `{ label: undefined }` は `?label=undefined` になる
- 型が付くのはパスを作る側のみ
  - 受け取る側の `searchParams` は文字列のため、別に検証する

## バージョン注意

- 0.28 以上を使う
  - 0.22 では、`Query` に文字列以外(`number` 等)があると、生成した `$path.ts` が型エラーになる
