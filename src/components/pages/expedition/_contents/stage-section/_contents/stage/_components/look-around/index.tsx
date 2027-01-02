'use client'

import { Binoculars } from 'lucide-react'

import { PanelAreaButton } from '@/components/ui/panel'
import { cn } from '@/utils/cn'

import { LOOK_ARROWS } from './index.constants'
import { useLookAround } from './index.hooks'

/**
 * マップを見回す UI
 *
 * - 双眼鏡のボタン（パネルのアイコンの列へ並ぶ）で、表示領域の端へ 8 方向の矢印を出し入れする
 * - 矢印で視点を動かす。終了すると bot へ戻る
 * - 表示領域と同じ大きさの、`relative` の要素の中へ置く
 */
export const LookAround = () => {
  const { handleToggleClick, isBotActing, isLooking, panCamera } =
    useLookAround()

  return (
    <>
      <PanelAreaButton
        disabled={isBotActing}
        icon={Binoculars}
        label="見回す"
        onClick={handleToggleClick}
        pressed={isLooking}
      />
      {isLooking && (
        <fieldset
          aria-label="視点の移動"
          className={cn(
            // 共通（位置）: 表示領域の端。下はパネルのアイコンの列（30px）の上まで。後に並べて、お知らせの帯（同じ z-20）より手前にする
            'absolute inset-x-1 bottom-9 top-1 z-20',
            // 共通（配置）: 3×3 を端へ寄せる
            'grid grid-cols-[repeat(3,auto)] place-content-between',
            // 共通（pointer-events）: 矢印の間のマスのクリックを通す
            'pointer-events-none',
          )}
        >
          {LOOK_ARROWS.map((arrow) => {
            // 中央: 空ける
            if (!arrow) return <span key="center" />

            const { icon: Icon, label, ratio } = arrow

            return (
              <button
                aria-label={`${label}を見る`}
                className={cn(
                  // 共通（pointer-events）: 親で切ったクリックを受ける
                  'pointer-events-auto',
                  // 共通（見た目）: 丸い半透明のボタン
                  'rounded-full border border-gray-300 bg-white/80 p-1.5 text-gray-600',
                  // hover: 背景を薄い灰色に
                  'hover:bg-gray-100',
                )}
                key={label}
                onClick={() => panCamera(ratio)}
                type="button"
              >
                <Icon size={20} />
              </button>
            )
          })}
        </fieldset>
      )}
    </>
  )
}
