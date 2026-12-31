import { CSSProperties, memo } from 'react'

import { HEX_INSET_RATIO } from '@/components/pages/expedition/_stage-components/hex-stage/_components/geo-layer'
import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'
import {
  computeHexGridBounds,
  hexCellCenter,
  hexPolygonPoints,
} from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex-layout'

import { getBorderCells } from '../../_lib/get-border-cells'

type BorderLayerProps = {
  /** 列数 */
  cols: number
  /** 六角形の外接円半径 (px)。`GeoLayer`/`ActorsLayer` と同じ値を渡し座標をズレさせない */
  hexSize: number
  /**
   * 外周のマスの DOM を visibility registry へ登録する
   *
   * - 省略時は常時表示。渡した場合は隣のマスへ着くまで非表示になる
   */
  registerVisibilityNode?: (cell: HexCell, el: HTMLElement | null) => void
  /** 行数 */
  rows: number
}

/**
 * 盤面の外周（範囲外の 1 周）を黒塗りで表示するレイヤー
 *
 * - 非対話の表示のみ。範囲外への進入の拒否は移動の判定・経路探索が行う
 * - 床の大きさには含めない。床の外へはみ出して描く
 */
export const BorderLayer = memo((props: BorderLayerProps) => {
  const { cols, hexSize, registerVisibilityNode, rows } = props

  const bounds = computeHexGridBounds(cols, rows, hexSize)

  return (
    <>
      {getBorderCells(cols, rows).map((cell) => {
        const center = hexCellCenter(cell, hexSize, bounds)

        const style: CSSProperties = {
          height: bounds.cellHeight,
          left: center.x,
          pointerEvents: 'none',
          position: 'absolute',
          top: center.y,
          transform: 'translate(-50%, -50%)',
          width: bounds.cellWidth,
        }

        return (
          <div
            key={`${cell.q},${cell.r}`}
            ref={(el) => registerVisibilityNode?.(cell, el)}
            style={style}
          >
            <svg height={bounds.cellHeight} width={bounds.cellWidth}>
              <polygon
                fill="#000"
                points={hexPolygonPoints(hexSize, HEX_INSET_RATIO)}
              />
            </svg>
          </div>
        )
      })}
    </>
  )
})

BorderLayer.displayName = 'BorderLayer'
