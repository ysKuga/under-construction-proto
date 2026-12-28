# パネルの共通の部品を expedition から独立させる

PR: #488（親: #393）

## 目的

パネルの store・共通の部品を `src/components/ui/panel/` へ移し、他のページからも使えるようにする。

- 見た目・動きは変えない

## 背景・制約

- 移す前は、以下で expedition に依存していた
  - store を expedition の `_stores/panels` に置いていた
  - 右の上限に、expedition のステージの段の anchor 名を直接書いていた
- 全体の設計: (../../decision-records.md 2026-12-28 パネルの独立)

## 懸念・リスク

- 右の上限は CSS 変数で渡すため、変数名の誤りは型チェックで見つからない（画面の右端から 16px になる）
