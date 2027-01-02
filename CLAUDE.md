# CLAUDE.md

## 文体

本ファイル・分割後の各ファイル、原始人口調で記述。敬語・クッション・前置き 不要。体言止め・助詞省略可。

- ファイル書込時にプラグイン genshijin による口調確認を行わない。通常で書く。

## アイディア参照

「アイディア」「あいでぃあ」関連 質問・追記依頼時、`docs/concept/ideas/README.md` 参照。

- 雑多アイディア集 (issue #4)
- 内容固まった項目 → `docs/terminology/` へ切り出し
- 追記時 既存文体(通常日本語)に合わせる

## docs/concept 構成

- [structure/](docs/concept/structure/README.md) — 構成 (issue #1)
- [README.md](docs/concept/README.md) — 概念 (issue #2)
- [flow/](docs/concept/flow/README.md) — 関心 (issue #3)
- [ideas/](docs/concept/ideas/README.md) — あいであ (issue #4)
- [implementation/](docs/concept/implementation/README.md) — 実装方針

## パフォーマンスについて

実装に当たり軽量さや速度などのパフォーマンスに気を付ける。

@docs/performance/README.md

## コーディング規約

### hooks 変数命名

`useXxx()` 呼出結果 受ける変数、`use` 除いた部分そのまま変数名にする。

```ts
const actorPosition = useActorPosition()
```

複数プロパティ 分割代入で受ける場合(`const { dispatchMoveIntent, gridSize } = useActorControl()` 等)は対象外、各プロパティ名そのまま使用。

hook 自体の命名も上記と対応させる。戻り値を単一の変数でそのまま受ける想定なら、`use` 除いた部分が変数名としてそのまま自然になるよう名付ける。戻り値が値(名詞)でなく関数の場合、hook 名にも動詞含める(`useCellTitle` でなく `useGetCellTitle` → `const getCellTitle = useGetCellTitle()`)。詳細は [react/hooks.md](.claude/rules/react/hooks.md)。

### JSDoc 構成

ホバー表示は Markdown 解釈される。タイトル(簡潔な要約) → 1行空け → 詳細(箇条書き) の構成にする。

```ts
/**
 * タイトル
 *
 * - 詳細1
 * - 詳細2
 */
```

- 単一行で完結する短い説明(プロパティの一言コメント等)はタイトルのみで可、詳細不要・空行不要。
- 詳細内の1文が複数行にまたがり、かつ改行を維持したい場合(別の詳細と混ざらないようにしたい場合)、行末に `\` 必須。\
  単に見た目の折返しで1文を分割しているだけなら不要(表示時に自動で連結される)。

### プロパティ JSDoc

type/関数戻り値オブジェクトの各プロパティ、`/** ... */` で個別コメント付与。型全体のコメントとは別に、フィールド単位で意味を明示する。

```ts
type Stage04Props = {
  /** 列数 */
  cols: number
  /** 行数 */
  rows: number
}
```

### 関数引数 JSDoc

公開関数(export 対象)の引数、`@param` で個別コメント付与。内部 helper・自明な引数(useReducer の reducer 等 契約上決まる形)は対象外。`@param` 群は JSDoc 構成でいう「詳細」に相当、タイトルとの間を1行空ける。

```ts
/**
 * 状態遷移を1ステップ進める
 *
 * @param state 現在の状態
 * @param event 受信した生イベント
 */
export const reducePointerState = (
  state: PointerState,
  event: PointerRawEventType,
): PointerTransition => /* ... */
```

### JSDoc

@.claude/rules/jsdoc.md

### React

@.claude/rules/react/hooks.md
@.claude/rules/react/ref-naming.md
@.claude/rules/react/r3f-state.md
@.claude/rules/react/game-state.md
@.claude/rules/react/game-phases.md
@.claude/rules/react/component-nesting.md
@.claude/rules/react/props-with-children.md
@.claude/rules/react/stories.md
@.claude/rules/react/layout-change.md
@.claude/rules/react/use-id.md
@.claude/rules/react/actor-role.md
@.claude/rules/react/reduced-motion.md

### Tailwind

@.claude/rules/tailwind.md

### 条件分岐

@.claude/rules/if-intent.md

### ゲームの中核

@.claude/rules/game-core-independence.md

### event

@.claude/rules/event-driven-actions.md
@.claude/rules/event-ui-jurisdiction.md
@.claude/rules/feature-addition-scope.md

### ディレクトリ構成

@.claude/rules/aggregation-index.md
@.claude/rules/sibling-import.md
@.claude/rules/move-path-references.md
@.claude/rules/features-placement.md

### 命名の一貫性

@.claude/rules/naming-consistency.md

## 複数ファイルの一括置換

複数ファイルへまたがる文字列置換(import 切替等)、python ヒアドキュメントで置換関数を都度書かず `.claude/scripts/replace-in-files.py` 使用。

```bash
python3 -I -B .claude/scripts/replace-in-files.py - <<'EOF'
{"path/to/a.ts": [["置換前", "置換後"]]}
EOF
```

- ヒアドキュメント、常に `<<'EOF'`
  - 引用符なし `<<EOF` 禁止。バッククォートがコマンド置換され消える
    - hook(`.claude/scripts/check-replace-heredoc.py`)が拒否する
  - シェル変数使わず、パスは JSON へ直接書く
- 文字列の置換、一致した箇所 全て置換
  - 同じ置換を回数分並べない。2 つ目以降が not found で全体失敗
- 置換前文字列が1つでも見つからなければ、全ファイル未変更で失敗
- 同一ファイル内の置換は記述順に適用
- 関数・JSDoc 等のブロック丸ごと削除・差替え、範囲置換で行う。ヒアドキュメントで `index` 計算等を都度書かない
  - `{"start": "開始", "end": "終了", "new": "置換後"}`: 開始〜終了の直前を差替え(開始含む・終了含まない)
  - `end` 省略時、開始〜ファイル末尾を差替え(末尾の項目の削除等)
  - 削除は `"new": ""`。開始が複数一致する場合は失敗
- import パスの付替え等、パターン × 多数ファイルの置換も `sed -i` でなく本スクリプトで行う
  - パスへ glob(`src/a/**/*.ts`)、置換へ `{"regex": "...", "repl": "..."}` を指定する
  - glob 指定時、一致しないファイルは飛ばす。どのファイルにも一致しない置換のみ失敗
  - 一部の配下を glob から外す場合、`!` で始まるキーへ除外の glob を書く(`{"!src/a/_prototypes/**": []}`)

## コード整形

コード(`.ts`/`.tsx` 等)・Markdown(`.md`)、`npx oxfmt <変更ファイル>` で整形([docs/package/format/oxfmt](docs/package/format/oxfmt/README.md))。

- 対象、変更したファイルのみ。`npx prettier` で整形・検査しない
- 既存コードに oxfmt 未適用箇所あり、変更外の箇所へ差分出る場合あり。無関係な整形差分 戻す(コミットのスコープ外のため)
- コピー・import の一括書換等、変更行が多数ファイルへ散る場合、ファイル全体へ oxfmt 当てない
  - `python3 -I -B .claude/scripts/format-import-blocks.py <ファイル>...` で import ブロックのみ整形
  - コピー直後は整形せずコミット(コピー元との差分を書換のみに保つため)
- oxfmt は import の並び(`import/order`)を直さない
  - 置換で import を書換・追加した後、変更したファイルへ `npx eslint --fix` 当てる
    - ディレクトリ単位で当てない。変更外のファイルも書き換わる
  - 変更外の import の並び替え(既存の違反)が混ざった場合、戻す
  - 変更前から import の並びの違反があるファイル、`eslint --fix` 当てない
    - 違反の修正が変更の差分へ混ざるため。import を手で並べる

## テスト実行

一時検証テスト(`__verify__.test.tsx` 等)実行時、標準 `vitest.config.ts` 使用可。setupFiles 外した一時 config 作成不要。

- `__mocks__/zustand.ts` は `create`/`createStore` のみモック対象、`useStore` 未対応。\
  zustand vanilla store + `useStore` パターンのテストは `vi.unmock('zustand')` 要。
- `vi.fn()` へ型引数付ける(例: `vi.fn<HexStageHandle['warp']>()`)
  - 理由: 型引数なし、`yarn lint`(oxlint の `vitest/require-mock-type-parameters`)でエラー
    - PR #542 等で書き直し発生
- `npx vitest run`、`timeout` で上限付けて実行(`timeout 200 npx vitest run ...`)
  - Bash 側の timeout も合わせて延ばす
  - 理由: 型チェック・lint とまとめた実行が 120 秒で終わらずバックグラウンドへ移り、止めるのに手間取った(PR #411)

## 実ブラウザ動作確認

Storybook + Playwright ヘッドレス Chromium 検証、端末に Chromium 本体・依存ライブラリ (`libnss3` 等) 未導入の場合あり。

- 事前に `make playwright-install` 実行要 (sudo 要のため Claude からは実行不可、ユーザー側で実行)。\
  詳細・導入漏れの症状は [docs/package/testing/@playwright/test](docs/package/testing/@playwright/test/README.md)。
- 導入済なら Playwright script で `chromium.launch()` 直接可、`chromium-cli` 不在時の代替手段。
- 検証スクリプトは `.claude/.scratch/verify.mjs` 固定名で作成(都度別名 `verify-xxx.mjs` は禁止)。\
  許可リスト肥大化防止のため。内容は毎回上書き、`.claude/.scratch/` は gitignore 対象。
- 検証完了後、`.claude/.scratch/verify.mjs` 削除する。放置禁止。
- 実装途中の UI 確認も `story-verifier` サブエージェントへ委譲。メインで `.claude/.scratch/verify.mjs` 直接回さない。
  - 理由: 検証出力・スクリーンショット大量でメインのコンテキスト圧迫。使うのは OK/NG・観測値のみ
- 見た目の調整中(大きさ・濃さ・位置等の値をユーザーと詰めている間)、`story-verifier` へは代表の story 1 つのみ渡す。
  - 確認する内容も、変えた点のみに絞る
    - 周辺要素の位置等([layout-change.md](.claude/rules/react/layout-change.md)「確認」)は最終確認で見る
  - 調整中のコミットでは、全 story の確認は不要
  - 値が固まった後、最終確認として下記の全 story の確認を 1 回行う
  - 理由: PR #513 で調整のたび全 story の確認を頼み直し、結果が出る前に次の変更が入った
- 調整中以外(値が固まった後の最終確認を含む)、`story-verifier` へ変更の影響する story 全て渡す(`Default`・`Debug` 等)。一部の story のみの確認禁止。
  - レイアウト変更時、変更対象に加え周辺要素の位置も観測値として返させる
  - 理由: PR #369
    - `Default` の確認漏れ(`Debug` のみ確認)
    - 周辺要素(ゴール到達表示)の位置ずれ見逃し

### 新しいディレクトリの Tailwind のクラス

常駐 Storybook、新しく作ったディレクトリのクラスを CSS へ入れない場合あり（色・位置が出ない）。

- 対処: `touch src/styles/globals.css`（更新時刻のみ、中身は変えない）で CSS を作り直させる
- 理由: PR #436 で story の横棒の色・縦線が出ず、`story-verifier` を 2 回やり直した

### Storybook 常駐

動作確認毎、起動・停止 繰返し禁止。ユーザー側で立ち上げっぱなしにする運用。

- 起動確認・未起動時の起動・起動待ち、`story-verifier` が行う。メインで起動・待機しない(手順重複のため)。
- 確認後も停止しない(次回以降 再利用のため)。

## 状況の書き出し

ファイルの変更・コミット・PR 操作を伴う作業、毎回 [status-note](.claude/skills/status-note/SKILL.md) で、対象の steering ディレクトリの `status.md`（untracked、コミットしない）へ概要と返答の仕方を書き出す。

- 書き出す時: 作業の開始時・確認で止まる時・作業の完了時
  - 確認事項の有無を問わない。`status.md` が無ければ新しく作る
- 質問への回答・調査のみの場合、確認で止まる時のみ書き出す
- 書き出すのはメインのみ。サブエージェントは書き出さない
- 見た目の調整中（上記「実ブラウザ動作確認」と同じ）、`status.md` の書き出しと作業中の行は省略可（[status-note](.claude/skills/status-note/SKILL.md)「見た目の調整中」）
- 返答を受けて作業を再開する時、`status.md` の末尾へ作業中の行を足す（無ければ新しく作る）
  - 作業が終わったら、完了時の上書きで作業中の行を消す
- チャットの返答でも、確認事項は `## [確認]` の見出しの下へまとめる
  - 本文の途中・末尾の文章へ混ぜない
  - 番号付きにし、番号で返答を受けられるようにする
  - 理由: 確認がどこに書いてあるか探す手間を減らすため
  - 見出しは `[]` で囲み、本文の見出しと見分けやすくする

## パッケージ導入

@.claude/rules/package.md

## issue 紐づけ

@.claude/rules/issue-linking.md

## steering ディレクトリ命名

@.claude/rules/steering.md

## コミット

@.claude/rules/commit.md

## PR

@.claude/rules/pr.md
