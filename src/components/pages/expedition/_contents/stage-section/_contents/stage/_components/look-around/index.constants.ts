import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
} from 'lucide-react'

/** 矢印 1 回で視点をずらす量（表示領域の大きさに対する割合。約 2 マス分） */
const PAN_RATIO = 0.25

/** 視点を動かす矢印。左上から右下へ、3×3 の並び順。`undefined` は中央の空き */
export const LOOK_ARROWS = [
  { icon: ArrowUpLeft, label: '左上', ratio: { x: -PAN_RATIO, y: -PAN_RATIO } },
  { icon: ArrowUp, label: '上', ratio: { x: 0, y: -PAN_RATIO } },
  { icon: ArrowUpRight, label: '右上', ratio: { x: PAN_RATIO, y: -PAN_RATIO } },
  { icon: ArrowLeft, label: '左', ratio: { x: -PAN_RATIO, y: 0 } },
  undefined,
  { icon: ArrowRight, label: '右', ratio: { x: PAN_RATIO, y: 0 } },
  {
    icon: ArrowDownLeft,
    label: '左下',
    ratio: { x: -PAN_RATIO, y: PAN_RATIO },
  },
  { icon: ArrowDown, label: '下', ratio: { x: 0, y: PAN_RATIO } },
  {
    icon: ArrowDownRight,
    label: '右下',
    ratio: { x: PAN_RATIO, y: PAN_RATIO },
  },
] as const
