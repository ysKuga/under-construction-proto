import { expect, test } from 'vitest'

import {
  colRowToAxial,
  HEX_DIRECTIONS,
  isHexCellInGrid,
} from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'

import { getBorderCells } from './get-border-cells'

test('1 マスの盤面は、隣接する 6 マスを返す', () => {
  const cells = getBorderCells(1, 1)

  expect(cells).toHaveLength(6)
  expect(cells).toEqual(expect.arrayContaining([...HEX_DIRECTIONS]))
})

test.each([
  [5, 5],
  [4, 3],
])('%i×%i の盤面の範囲外の隣接マスを、過不足・重複なく返す', (cols, rows) => {
  /** 盤面の全マスの隣接マスのうち、範囲外のもの */
  const expected = new Set(
    Array.from({ length: cols * rows })
      .flatMap((_, index) => {
        const cell = colRowToAxial(index % cols, Math.floor(index / cols))

        return HEX_DIRECTIONS.map((direction) => ({
          q: cell.q + direction.q,
          r: cell.r + direction.r,
        }))
      })
      .filter((cell) => !isHexCellInGrid(cell, cols, rows))
      .map((cell) => `${cell.q},${cell.r}`),
  )
  /** 列挙した外周のマス（`q,r` 形式） */
  const actual = getBorderCells(cols, rows).map((cell) => `${cell.q},${cell.r}`)

  expect(actual).toHaveLength(expected.size)
  expect(new Set(actual)).toEqual(expected)
})
