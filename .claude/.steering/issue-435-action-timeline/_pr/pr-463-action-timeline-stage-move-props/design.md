# HexStage へ渡す移動の判定・通知を除く

PR: #463（親: #435、#462 の上に積む）

## 目的

GM へ移して使われなくなった、expedition から HexStage へ渡す移動の判定・通知を除く。挙動は変えない。

## 背景・制約

- 移動の判定・位置の更新は、GM の結果の処理が行う
- 範囲外: HexStage 側の実装（`followPath`・`moveTo` 等）の削除（次の PR）

## 基本構成

- `HexStage` へ渡していた `canEnterCell`・`onCellChange` を除く
- 進入可否の判定（`useCanEnterCell`）は、移動可能マスの表示用のみ残す

## 懸念・リスク

- 移動の判定（`canEnterByMove`）と移動可能マスの表示の判定は、別の実装のまま
