---
name: pr-create
description: プロジェクトの PR ルール(タイトルの issue 番号・ベースブランチ・Storybook リンク・steering close 確認)に従って PR を作成・更新する。「PR を作成」「PR を出す」「PR 本文を書いて」等の依頼時に使用する。
---

## サブエージェントの呼出

本スキルで使う `story-verifier`・`workflow-retro` は、`.claude/agents/` へ追加・更新した直後のセッションでは未登録の場合がある。

- 呼出が `Agent type '...' not found` で失敗した場合、general-purpose エージェントへ `.claude/agents/<name>.md` を読ませ、本文の指示どおりに動かす

## 手順

### 1. 差分を把握する

- `git log --oneline <base>..HEAD` と `git diff --stat <base>...HEAD` で変更範囲を確認する
- 変更ファイル数を数える(削除・中身を変えない移動を除く)

```bash
git diff --name-status -M <base>...HEAD | grep -vcE '^(D|R100)'
```

- 10 を超える・下準備と本対応が混在する場合、分割を提案する([.claude/rules/pr.md](../../rules/pr.md)「粒度」)
  - 分割は PR を積む形(連番のブランチ)
  - 分けない場合、理由を本文の「補足」へ書く
  - 手順 6 の `gh pr create`・`gh pr ready` で hook が確認を求める。理由を添えてユーザーの承認を待つ

### 2. ベースブランチを決める

- 未マージ PR のブランチから切っている場合はそのブランチ、それ以外は main
- 判定: `git merge-base --is-ancestor origin/main HEAD` と、親ブランチの PR 状態(`gh pr list --head <branch>`)

### 3. 確認を実施する

push 前に以下を通す。失敗した場合は PR 作成へ進まず報告する(ESLint の変更前からの違反のみの場合を除く)。

```bash
yarn -s check-types >/dev/null 2>&1; echo "types: $?"
yarn -s lint >/dev/null 2>&1; echo "lint: $?"
git diff --name-only --diff-filter=d <base>...HEAD -- '*.ts' '*.tsx' | xargs -r npx eslint; echo "eslint: $?"
NEXT_PUBLIC_API_URL=http://localhost:3000 npx vitest run <変更箇所>
```

- 型チェック・lint の成否は終了コードで判定する
  - 成功時は無出力のため、`tail` 等で出力を切り詰めると成否が分からない
  - 非 0 の場合のみ、リダイレクトを外して再実行しエラー内容を確認する

- ESLint は変更したファイルのみに当てる
  - `yarn lint` は oxlint のみで、ESLint の規則(`import/order` 等)を検出しないため
  - 変更で増えた違反は直す
  - 変更前からの違反は直さず、PR 本文の「補足」へ書いて進む([CLAUDE.md](../../../CLAUDE.md)「コード整形」)
    - 見分け方: [commit.md](../../rules/commit.md)「変更前からあるエラーか確かめる」

- `rules-reviewer` サブエージェントで、ブランチの差分をプロジェクト規約に照らして確認する
  - 指摘があれば修正・コミットしてから次へ進む
- UI 変更がある場合、`story-verifier` サブエージェントで Storybook 上の動作を確認する
- 差分が Markdown(`.md`)のみの場合、`rules-reviewer` のみ実施する
  - 型チェック・lint・ESLint・vitest・`story-verifier` は省略する(コードの変更がないため)
  - 省略した旨を PR 本文の「確認」へ記載する

### 4. タイトル・本文を作る

- タイトル: `#<issue番号> <type>: <説明>`(issue 番号は branch 名先頭の数字、無ければ省略)
- 本文の構成(既存 PR に合わせる)

```markdown
## 概要

<issue #N の PR-x 等の位置付け。1〜2 文>

## 変更内容

- <要素ごとに箇条書き、子要素で詳細>

## 確認

- <実行したテスト・tsc の結果>
- Storybook(<story 名>)で以下を確認
  - <確認内容>

## Storybook

- http://localhost:6006/?path=/story/<story-id>

## 補足

- <本 PR で扱わないこと・backlog へ回したこと>

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

- Storybook 節: `index.stories.tsx` を新規作成・更新した場合のみ。該当 story を全て列挙する
  - story id は `curl -s http://localhost:6006/index.json` から引く
- 該当しない節は省く

#### ラベル

[labels.md](labels.md) の「付け方」で選ぶ。

- GitHub のラベルと一覧を比べ、食い違いがあれば PR 作成前にユーザーへ報告する
  - 名前・description の違い
  - 一覧にないラベル
  - 直す向き(GitHub か labels.md か)はユーザーが決める

```bash
gh label list --limit 100 --json name,description -q '.[] | "\(.name)\t\(.description)"'
```

### 5. steering close を確認する

- `.claude/.steering/` 配下(`_closed/` 除く)で、本ブランチの変更に対応する steering を探す
- close 可能なら [steering-close](../steering-close/SKILL.md) で対応する(ユーザー承認後)

### 6. 作成する

```bash
git push -u origin HEAD
gh pr create --base <base> --assignee @me --label <ラベル>,... --title "<タイトル>" --body "<本文>"
```

- 先行作成済みの空 PR([steering-start-pr](../steering-start-pr/SKILL.md))がある場合は `gh pr edit` で本文・タイトル・ラベル(`--add-label`)を更新し、draft を解除する(`gh pr ready`)
- 作成した PR を、下記の形式でユーザーへ伝える

```markdown
#<PR 番号> <タイトル>
<URL>

base: `<base>`
label: `<ラベル>`, `<ラベル>`

- <変更・確認の要点。1 行ずつ簡潔に>
```

- 要点に含めるもの
  - 確認での指摘と直し方
  - 省いた確認
  - steering close の判断

### 7. 作業を振り返る

`workflow-retro` サブエージェントへ現在のブランチ名を渡し、定型化の候補を受け取る。

- 「候補なし」なら何も伝えない
- 候補があれば PR の URL と併せて提示する
- 作成・追記はユーザーの承認後に行う(本 PR へ積むか別 PR にするかも確認する)

## 複数の PR を並べて出す

機能ブランチの作業中にできた変更を別の PR として並べて出す場合。

- 対象: rule・小さなリファクタリング等
- 移す先: main から切った別のブランチ

### ブランチへ移す

- 移す変更はコミットせず作業ツリーに残したまま、`git switch -c <新ブランチ> main` で切る
  - 未コミットの変更は新ブランチへ持ち越される
- コード変更を含む場合、コミット前に `rules-reviewer` を通す([commit.md](../../rules/commit.md)「コミット前の規約確認」)
- 新ブランチで、移す対象のファイルのみ `git add` してコミットする
  - `git commit -a` は使わない。持ち越した他の変更まで入る
  - 他の PR 用の変更・元から残る未コミットの変更は add しない(持ち越したまま残る)
- 機能ブランチが新しい rule に沿う変更を含む場合、機能ブランチの PR 本文から rule の PR を参照する

### 確認

- 型チェック・lint・ESLint は `git switch` を繰り返さず、ブランチごとに別の作業ツリーで回す([stack-rebase](../stack-rebase/SKILL.md)「確認して push する」)

```bash
git worktree add --detach <一時ディレクトリ> <ブランチ>
ln -s $PWD/node_modules <一時ディレクトリ>/node_modules
(cd <一時ディレクトリ> && { yarn -s check-types >/dev/null 2>&1; echo "types: $?"; yarn -s lint >/dev/null 2>&1; echo "lint: $?"; git diff --name-only --diff-filter=d <base>...HEAD -- '*.ts' '*.tsx' | xargs -r npx eslint; echo "eslint: $?"; })
git worktree remove --force <一時ディレクトリ>
```

- `rules-reviewer` は 1 回にまとめ、ブランチ名と内容を列挙して渡し、ブランチごとに結果を返させる
- 手順 1〜6 をブランチごとに行う
  - 依存する順(rule → 適用)で作成し、後の PR 本文から前の PR を参照する
- 手順 7 の振り返りは 1 回にまとめ、全ブランチを渡す

### 理由

PR #424(デバッグ要素のポップオーバー化)の作業中に、rule とリファクタリングを #422・#423 へ切り出した。\
ブランチの作成・確認・PR 作成を手作業で行い、型チェックは `git switch` の繰り返しで回した。\
同じ切り出しは PR #407 → #408 でもあった([pr.md](../../rules/pr.md)「ベースブランチ」)。
