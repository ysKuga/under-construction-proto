# PR ルール

## タイトル

Issue に紐づく場合、コミットログと同様 Issue 番号を付与する。

- lefthook の prefix 付与はコミットメッセージのみ対象、PR タイトルには効かない。手動付与要。
- 形式: `#<Issue番号> type: 説明`(例: `#50 refactor: ...`)
- Issue 番号は branch 名先頭の数字から取得([コミットルール](commit.md)と同じ由来)。

## 粒度

PR 細かい単位で分ける。変更箇所 多いとレビュー時 把握不可。

- 下準備(汎用 hook 変更・置き場新設等)と本対応、同一 PR に混ぜない
- 実装計画時、PR 単位へ分解・依存関係付きで提示してから着手
- 依存しない PR、前段待たず並行作成可
- 新しい機能（store・hook・クラス等）の作成と、既存のページへの適用、計画の段階から別 PR にする
  - 作成の PR: 機能と確認用の story のみ
  - 適用の PR: 作成の PR の上に積む
  - PR タイトル・steering の design.md も、作成の範囲で書く
  - 確認用の story に表れない機能（クラス等）の確認: 下記「機能と適用を分けた PR の確認」
  - 理由: PR #439 で expedition への適用まで含めて計画し、「機能作成と適用を混在させない」と訂正を受けた
  - 前例: PR #417 の分割

### 変更ファイル数

1 PR の変更ファイル、10 以下。\
10 でも多い、少ないほどよい。

- 数えない
  - 削除・中身を変えない移動のみのファイル
    - 移動・削除の PR、機能を変えない
  - steering（`.claude/.steering/` 配下）
    - 作業の記録、確認の対象はコード側
    - 理由: PR #417 でコード 10・steering 5 の計 15 となり上限を超えた
- 超える場合、分割を検討した上で理由を PR 本文の「補足」へ書く
  - 理由次第で許容
  - `gh pr create`・`gh pr ready` の前、hook(`.claude/scripts/check-pr-file-count.py`)が数えて確認を求める
- 収まらない機能、PR を積んで(stack)分ける
  - 途中の PR で機能が未完成・一時的に動かないのは可
  - 型チェック・lint・テストは各 PR で通す(エラーを出さない)
- 理由: PR #410・#411 とも約 20 ファイル変更、確認が難しくなった

### 積んだ PR のブランチ名

共通のブランチ名へ、積んだ順の 2 桁の連番と内容を付ける。

- 形式: `{issue番号}-{共通の名前}-{連番}-{内容}`
  - 例: `393-rescue-sync-01-register-timing` → `393-rescue-sync-02-...`
- 各 PR のベース、1 つ前の連番のブランチ(`-01` は main)
- 分割計画: 親 backlog の項目へ番号付きの子要素で並べる([stack-rebase](../skills/stack-rebase/SKILL.md)「競合を直す」の形)

### 機能と適用を分けた PR の確認

機能だけの PR（クラス・hook の追加等）、単体では story に表れない。\
適用先のブランチで一時的に当てて確認する。

1. 作業中の差分を退避する: `git diff -- <対象> > <scratchpad>/<名前>.patch` → `git checkout -- <対象>`
   - `git stash` は使わない
     - `stash pop` の競合・自動モードでの `stash drop` の拒否で、退避の中身を手で戻すことになる（[commit.md](commit.md)「一部のファイルだけのコミット」）
2. 適用先のブランチへ切り替え、同じ変更を一時的に当てる
3. `story-verifier` で確認する（[CLAUDE.md](../../CLAUDE.md)「実ブラウザ動作確認」）
   - worktree では代わりにならない
     - 常駐 Storybook は作業ツリーを映す
4. 一時的な変更を戻し（`git checkout -- <対象>`）、元のブランチへ戻る
5. 退避した差分を当て直す（`git apply`）
6. `git status` で戻りを確認し、パッチを削除する

- 理由: PR #417 の分割で、機能の PR（スライダーを 2 段にするクラス）のクラスの要否を、適用先の #417 のブランチで確認した
  - 分割案は機能と適用を分ける PR が続き、同じ確認が繰り返し要る

## ベースブランチ

未マージ PR に依存する対応、main でなく依存先ブランチをベースにする。

- ブランチ作成: 依存先ブランチから切る
- PR 作成: `gh pr create --base <依存先ブランチ>`
- 依存なし → main ベース
- 依存先マージ後、GitHub が base を main へ自動変更。差分残る場合 main を取込む
- 作業途中で下準備を別 PR へ切り出す場合、手作業でなく [steering-start-pr](../skills/steering-start-pr/SKILL.md) で作成
  - 元の PR のベース付替え: 同スキルの手順に従う
  - 理由: PR #408 を手作業で切り出し、元の PR #407 の rebase・ベース付替えも手で行った

## Storybook リンク

対象 PR で `index.stories.tsx` を新規作成・更新した場合、PR 本文へ該当 story の URL を記載する。

- 常駐 Storybook(`localhost:6006`、[実ブラウザ動作確認](../../CLAUDE.md)参照)でブラウザ表示し、URL をコピーして使う
- 形式: `http://localhost:6006/?path=/story/<story-id>`(例: `http://localhost:6006/?path=/story/components-pages-find-path-prototypes-proto-03--default`)
- 複数 story 更新時は全て列挙する

## steering close 確認

PR 作成時、`.claude/.steering/` 配下(`_closed/` 除く)にブランチの変更へ対応する steering ディレクトリがあれば close 可能か確認する。

- 判定基準: 対象 design.md の「実装計画」項目が全て完了、または「目的」達成しているか
- close 可能と判断した場合、ユーザーへ提示・承認を得た上で `git mv .claude/.steering/[dir] .claude/.steering/_closed/[dir]` を実行
- 未完了項目が残る場合は close 対象外のまま維持
