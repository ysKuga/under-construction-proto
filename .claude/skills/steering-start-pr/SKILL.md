---
name: steering-start-pr
description: 着手確定済みの作業について、空コミットで PR を先行作成して番号を確保し、`_pr/pr-{番号}-slug/` の steering(design.md・backlog.md・decision-records.md)を作成する。「PR を作って着手」「実装を開始」等、PR 単位の作業へ入る時に使用する。作業途中で別 PR へ切り出す時・取り下げた PR を作り直す時・steering-close の直後に次の PR へ着手する時も、手動で空コミット・PR を作らず本スキルを使う。ユーザーが「着手」と明言しなくても、空コミットで PR を作る場面では使う。
---

## 引数

`$ARGUMENTS`: `[親 steering ディレクトリ] [slug] [タイトル]`

- 不足分は会話の文脈から補う。決まらなければユーザーへ確認する

## 手順

### 1. 配置を決める

[.claude/rules/steering.md](../../rules/steering.md) に従う。

- issue 直結配下のサブ作業(着手確定済み): `issue-N-slug/_pr/pr-{番号}-slug/`
- 正式サブ issue 配下: `issue-N-slug/_issues/issue-K-slug/_pr/pr-{番号}-slug/`
- issue 非紐づけ: `_pr/pr-{番号}-slug/`
- 検討段階の `YYYYMMDD-slug/` が既にある場合は新規作成せず、手順 4 で `git mv` する
- slug の命名は同階層の既存ディレクトリと照合する([.claude/rules/naming-consistency.md](../../rules/naming-consistency.md))

### 2. ブランチを切る

- ブランチ名は issue 番号を先頭に付ける(例: `297-en-spot-use`、[.claude/rules/issue-linking.md](../../rules/issue-linking.md))
- 変更ファイルが 10 を超えそうな場合、PR を積む形へ分ける([.claude/rules/pr.md](../../rules/pr.md)「変更ファイル数」)
  - 最初の PR の着手前、分割計画をユーザーへ提示し合意する
    - PR ごとの内容・変わるファイルの見積・依存の順
    - 各 PR で型チェック・lint・テストが通るか(途中で機能が未完成なのは可)
  - 合意した計画、親 backlog の項目へ番号付きの子要素で書く
  - ブランチ名は連番付き(例: `393-rescue-sync-01-register-timing`、同「積んだ PR のブランチ名」)
  - 2 つ目以降、1 つ前の連番のブランチから切り、本スキルで 1 PR ずつ作る
- 未マージ PR に依存する場合は依存先ブランチから切る([.claude/rules/pr.md](../../rules/pr.md)「ベースブランチ」)
  - 切る前に、依存先の PR がマージ済みでないか確かめる
    - `git fetch --prune` と `gh pr view <依存先の PR 番号> --json state`
      - 手元の `origin/<依存先ブランチ>` は、リモートで消えた後も残って見える
    - MERGED の場合
      - main を最新にする
      - main から切る
      - `--base main` で PR を作る
    - 切った後に分かった場合: `git rebase --onto main <依存先の head>` で付け替える
      - main と依存先の head の中身が同じなら付け替えは要らない(`git diff <依存先の head> main` が空)
    - 理由: PR #429 で、マージ済みの PR #428 のブランチをベースに `gh pr create` し失敗した(`Base ref must be a branch`)
      - 原因の調査とユーザーへの確認の往復を要した
- 作業途中の PR から下準備を切り出す場合(元の PR が切り出す PR に依存する)
  - 切り出す PR のブランチは main(または元の PR のベース)から切る
  - 下準備は切り出す PR のブランチ上で実装する
    - 元のブランチへ既に積んだ場合: 切り出す PR のブランチへ cherry-pick し、元のブランチからは外す
  - 切り出す PR の作成後、元の PR のブランチを切り出した PR のブランチへ付け替える
    - 手順は [stack-rebase](../stack-rebase/SKILL.md)(競合の直し方・件名の確認・force push の承認を含む)

### 3. 空コミットで PR を作成する

```bash
git commit --allow-empty -m "chore: <作業内容> の PR を作成する"
git push -u origin HEAD
gh pr create --draft --base <main or 依存先ブランチ> --assignee @me --title "#<issue番号> <type>: <説明>" --body "<概要のみ>"
```

- コミットメッセージの issue 番号は lefthook が自動付与する。手で付けない
- PR タイトルの issue 番号は手で付ける([.claude/rules/pr.md](../../rules/pr.md))
- 本文は概要だけでよい。変更内容は [pr-create](../pr-create/SKILL.md) で完成させる
- 発行された PR 番号を控える
- ブランチの issue（ブランチ名の先頭の番号）の本文の PR の一覧へ、`- #<PR番号>` を足す
  - 理由: PR #436 の作成後に手で足していた
  - 一覧は新しい順（降順）。先頭へ足す
    - 理由
      - 末尾へ足すと、PR が増えるほど新しい PR を見るのにスクロールが要る
      - 既存の issue（#393・#137 等）も降順
      - issue #435 で末尾へ足し、昇順になった

```bash
gh issue view <issue番号> --json body -q .body > <scratchpad>/<issue番号>.md
# PR の一覧の先頭へ `- #<PR番号>` を足す（一覧が無ければ `## PR` の見出しごと末尾へ追記）
gh issue edit <issue番号> --body-file <scratchpad>/<issue番号>.md
```

### 4. steering を作成する

- `_pr/pr-{番号}-slug/` を作成する(検討段階のものがあれば `git mv`)
- 実装計画（backlog.md）・テストの範囲を決める前に、親 issue の本文・親 design を確認する
  - 「実装時に検討」「今後」とした項目は、計画・テストに入れない
  - 最初の PR は、目的を満たす最も単純な形にする
  - 理由: PR #436
    - 親で「戦闘の実装時に検討」とした判断（打ち消し等）を、最初の PR の計画・テストへ入れた
    - 訂正を受け、範囲を絞り直した
- [.claude/.steering/CLAUDE.md](../../.steering/CLAUDE.md) の構成に従い3ファイルを置く
  - design.md: `# タイトル` → `PR: #番号`(親があれば `(親: #N)`) → 目的 → 背景・制約 → 懸念・リスク
  - backlog.md: `# 実装計画（<タイトル>）` + 未完了項目
  - decision-records.md: `# 決定事項（<タイトル>）` + 当日日付のエントリ
- リポジトリ内の他ディレクトリ(`docs/` 等)へのリンクは、書く前に相対パスをコマンドで求める
  - 理由: `_issues/issue-K-slug/_pr/pr-M-slug/` 等の深い階層では `../` の数を誤りやすい
    - PR #405 で 1 つ多かった

```bash
realpath -m --relative-to=<作成先ディレクトリ> <リンク先>
```

- 作成直後、相対リンクのリンク先が実在するか確認する
  - エラーが出たリンクは、`sed -i` でなく `replace-in-files.py` で直す([CLAUDE.md](../../../CLAUDE.md)「複数ファイルの一括置換」)

```bash
(cd <作成したディレクトリ> && grep -ohE '\]\([^)#]+' *.md | sed 's/^](//' | grep -v '^http' | xargs ls >/dev/null)
```

- 親 backlog の該当項目へ、新しい design.md へのリンクを子要素として追記する
  - 行番号指定の `sed -i` でなく `replace-in-files.py` で、項目の末尾の行を「末尾の行 + リンク行」へ置換する([CLAUDE.md](../../../CLAUDE.md)「複数ファイルの一括置換」)
  - 理由: 行番号指定は、事前に読んだ時点から行がずれると別の位置へ入る
- `~/.claude/recent.md` へ1行追記する(`/steering` コマンドと同形式)

### 5. コミット

- `docs(steering): <作業内容> の design を作成する`
