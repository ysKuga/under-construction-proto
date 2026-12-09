# PR のラベル

GitHub のラベルの一覧と付け方。
PR 作成時、`gh label list` の結果と本表を比べる([SKILL.md](SKILL.md)「ラベル」)。

## 一覧

| 名前               | description                               | 状態         |
| ------------------ | ----------------------------------------- | ------------ |
| `bug`              | 不具合の修正                              |              |
| `documentation`    | 文書(docs・steering 等)の追加・更新       |              |
| `enhancement`      | 機能の追加・改善                          |              |
| `refactor`         | リファクタリングなど                      |              |
| `claude`           | CLAUDE.md など Claude Code 関連           |              |
| `settings`         | ツール・ビルドの設定(.claude/ 配下を除く) |              |
| `modules`          | ライブラリの導入など                      |              |
| `eslint`           | ESLint の設定                             |              |
| `prototypes`       | プロトタイプで作成                        |              |
| `samples`          | サンプルとして使用する実装について        |              |
| `theater`          | ゲームで使用する部品など                  |              |
| `storybook`        | Storybook 関連                            |              |
| `duplicate`        | 既存の issue・PR と重複している           | 現時点不使用 |
| `good first issue` | 初めての人向け                            | 現時点不使用 |
| `help wanted`      | 協力を求める                              | 現時点不使用 |
| `invalid`          | 内容が正しくない                          | 現時点不使用 |
| `question`         | 追加の情報が必要                          | 現時点不使用 |
| `wontfix`          | 対応しない                                | 現時点不使用 |

- 現時点不使用: GitHub の初期のラベル。PR へ付けない

## 付け方

type と変更ファイルの場所の組み合わせで付ける。
複数可。

### type

PR の主な type(タイトルの type)で 1 つ選ぶ。

- `.claude/`・`CLAUDE.md` のみの変更: `claude`(type によらない)
- `feat`: `enhancement`
- `fix`: 中身で分ける
  - 明確な不具合(意図と違う挙動・エラー): `bug`
  - 意図どおりの挙動の微調整(見た目・操作感・閾値等): `enhancement`
- `refactor`: `refactor`
- `docs`(steering・`docs/` 等): `documentation`
- `chore` 等: 場所のラベルのみ。該当なしならユーザーへ確認する

### 場所(併用)

| 変更ファイル                                                           | ラベル       |
| ---------------------------------------------------------------------- | ------------ |
| `_prototypes/` 配下                                                    | `prototypes` |
| `src/components/samples/` 配下                                         | `samples`    |
| `src/components/theater/` 配下                                         | `theater`    |
| `.storybook/`・Storybook の addon 等の設定(stories の追加・更新は除く) | `storybook`  |
| `package.json` の依存                                                  | `modules`    |
| ESLint の設定                                                          | `eslint`     |
| Makefile・lefthook・lint 等のツールの設定                              | `settings`   |
