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

### 変更ファイル数

1 PR の変更ファイル、10 以下。\
10 でも多い、少ないほどよい。

- 数えない: 削除・中身を変えない移動のみのファイル
  - 移動・削除の PR、機能を変えない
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
