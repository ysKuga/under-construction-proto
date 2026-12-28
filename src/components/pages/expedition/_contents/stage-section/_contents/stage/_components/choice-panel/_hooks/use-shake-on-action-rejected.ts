import { useCallback, useRef } from 'react'

import { useExpeditionEventListener } from '../../../../../../../_events'
import { UseChoicePanelContentReturn } from '../index.types'

/**
 * 操作の拒否（`Expedition-action-rejected`）で選択肢パネルを揺らす
 *
 * - 吹き出し等の他の購読と並ぶため `allowMultiple` で購読する
 * - 揺れは Web Animations API で再生する。再生中に呼ばれても最初から再生し直す
 * - `transform` を動かす。`translate` は `Panel` が重なりの位置に使う
 * - 閉じている間は揺れが見えないため、条件を設けない
 *
 * @returns パネルの中身へ付ける ref
 */
export const useShakeOnActionRejected = (): Pick<
  UseChoicePanelContentReturn,
  'contentRef'
> => {
  /** パネルの中身 */
  const contentRef = useRef<HTMLDivElement>(null)

  /** 中身を入れているパネルごと揺らす（`Panel` の外枠が `section` である前提） */
  const shake = useCallback(() => {
    contentRef.current?.closest('section')?.animate(
      ['0', '-4px', '4px', '-4px', '4px', '0'].map((x) => ({
        transform: `translateX(${x})`,
      })),
      { duration: 400, easing: 'ease-in-out' },
    )
  }, [])

  useExpeditionEventListener('Expedition-action-rejected', shake, {
    allowMultiple: true,
  })

  return { contentRef }
}
