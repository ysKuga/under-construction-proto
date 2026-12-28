'use client'

import { cn } from '@/utils/cn'

import { usePanelsStore } from '../../_stores/panels'

import { useEffectCloseOnOutsideClick } from './_hooks/use-effect-close-on-outside-click'

/**
 * パネルのアイコンの列。開いたパネルを列の真下へ重ねる
 *
 * - 中身は持たない。各 `Panel` が、アイコンとパネルをこの要素へ入れる
 * - この要素の外側のクリックで、ピン留めしていないパネルを全て閉じる
 */
export const PanelArea = () => {
  const setAreaElement = usePanelsStore((state) => state.setAreaElement)

  useEffectCloseOnOutsideClick()

  return (
    <div
      className={cn(
        // 共通（配置）: アイコンの横並び
        'flex w-fit gap-1',
        // 共通（anchor）: パネルの位置の基準。同じページの他の列と混ざらないよう範囲を絞る
        '[anchor-name:--expedition-panel-area] [anchor-scope:--expedition-panel-area]',
      )}
      ref={setAreaElement}
    />
  )
}
