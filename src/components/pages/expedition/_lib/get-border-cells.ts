import {
  colRowToAxial,
  HEX_DIRECTIONS,
  HexCell,
  isHexCellInGrid,
} from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'

/**
 * 盤面の外周（範囲外で、盤面のマスに隣接するマス）を列挙する
 *
 * @param cols 列数
 * @param rows 行数
 */
export const getBorderCells = (cols: number, rows: number): HexCell[] =>
  Array.from({ length: rows + 2 })
    .flatMap((_, row) =>
      Array.from({ length: cols + 2 }).map((_, col) =>
        colRowToAxial(col - 1, row - 1),
      ),
    )
    .filter(
      (cell) =>
        !isHexCellInGrid(cell, cols, rows) &&
        HEX_DIRECTIONS.some((direction) =>
          isHexCellInGrid(
            { q: cell.q + direction.q, r: cell.r + direction.r },
            cols,
            rows,
          ),
        ),
    )
