# bot のいるマスのクリックで選択肢パネルを開閉する

PR: #483（親: #393）

## 目的

expedition で bot のいるマスをクリックした時に、選択肢パネルを開閉する。

## 背景・制約

- 開閉の命令（`ChoicePanelHandle.toggle`）は #482 で追加する
  - (../pr-482-expedition-choice-panel-toggle/design.md)
- 全体の設計: (../../decision-records.md 2026-12-26 bot のマスのクリック)

## 懸念・リスク

- 盤面の上部のマスはパネルに覆われ、押して閉じられない（親 backlog の既知の問題）
- bot の上半身は奥のマスに重なり、押すと奥のマスのクリックになる
