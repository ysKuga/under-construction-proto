import { HexCell, isHexAdjacent } from '../_lib/hex'

type UseHexMoveReturn = {
  /**
   * 隣接セルへの移動を試みる。移動したら `true`、隣接でない・進入不可なら `false`
   *
   * - `HexStageHandle.moveTo`（クリックの購読側からの命令）・経路に沿った自動移動で使う
   */
  tryMove: (cell: HexCell) => boolean
}

/**
 * hex グリッド上の隣接移動を管理する
 *
 * - 現在セルは `ActorsStoreProvider`(zustand store)が保持する（`HexStage` の外側）。
 *   ここでは移動の検証（隣接判定・進入可否）のみ行い、実際の位置更新は
 *   引数の `moveActor` へ委ねる
 * - 向き・歩行は位置の更新を受けた actor 自身が行う（`ActorsLayer` の `Actor`）
 *
 * @param currentCell 現在地セル(`useActorsStore` の `actors[actorId]` から取得)
 * @param moveActor 検証を通過したセルへ actor を移動する(呼び出し側で actorId を bind する)
 * @param onCellChange 現在地セル変更時（省略可）
 * @param canEnter 対象セルへ進入可能か（省略時は常に進入可能）。隣接判定に加えて
 *   このセルへの移動を拒否できる（expedition の障害物セル判定等）
 */
export const useHexMove = (
  currentCell: HexCell,
  moveActor: (cell: HexCell) => void,
  onCellChange?: (cell: HexCell) => void,
  canEnter?: (cell: HexCell) => boolean,
): UseHexMoveReturn => {
  const tryMove = (cell: HexCell): boolean => {
    if (!isHexAdjacent(currentCell, cell)) return false
    if (canEnter && !canEnter(cell)) return false

    moveActor(cell)
    onCellChange?.(cell)

    return true
  }

  return { tryMove }
}
