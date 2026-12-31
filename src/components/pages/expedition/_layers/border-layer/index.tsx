import { CSSProperties, memo, useId } from 'react'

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
 * - 盤面側を黒とし、外側へ向かって青みのグレーにする
 * - 非対話の表示のみ。範囲外への進入の拒否は移動の判定・経路探索が行う
 * - 床の大きさには含めない。床の外へはみ出して描く
 */
export const BorderLayer = memo((props: BorderLayerProps) => {
  const { cols, hexSize, registerVisibilityNode, rows } = props

  /** グラデーションの id の接頭辞（マスごとに向きが違うため、マスの座標を足して使う） */
  const gradientIdPrefix = useId()

  const bounds = computeHexGridBounds(cols, rows, hexSize)

  return (
    <>
      {getBorderCells(cols, rows).map((cell) => {
        const center = hexCellCenter(cell, hexSize, bounds)

        /** 盤面の中心からマスの中心への角度 (rad) */
        const angle = Math.atan2(
          center.y - bounds.containerHeight / 2,
          center.x - bounds.containerWidth / 2,
        )
        /** マスの中心からグラデーションの端までの差 X (px) */
        const dx = Math.cos(angle) * hexSize
        /** マスの中心からグラデーションの端までの差 Y (px) */
        const dy = Math.sin(angle) * hexSize
        /** グラデーションの id */
        const gradientId = `${gradientIdPrefix}${cell.q},${cell.r}`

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
              <linearGradient
                gradientUnits="userSpaceOnUse"
                id={gradientId}
                x1={bounds.cellWidth / 2 - dx}
                x2={bounds.cellWidth / 2 + dx}
                y1={bounds.cellHeight / 2 - dy}
                y2={bounds.cellHeight / 2 + dy}
              >
                <stop offset="0" stopColor="#000" />
                <stop offset="1" stopColor="#475569" />
              </linearGradient>
              <polygon
                fill={`url(#${gradientId})`}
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
