import { useCallback, useMemo } from 'react'

import { useExpeditionEventDispatcher } from '../../_events'
import {
  canChargeEnergy,
  useRescueSituation,
} from '../../_hooks/use-rescue-situation'
import { getCarriedItemPresentation } from '../../_lib/item-presentation'
import { useCarriedItemStoreApi } from '../../_stores/carried-items'
import { useChoiceSelectEventListener } from '../_hooks/use-choice-select-event-listener'
import { useEffectRegisterChoice } from '../_hooks/use-effect-register-choice'

/**
 * EN 切れの救助（手持ちのアイテムの使用）の選択肢を登録し、選択時に使う
 *
 * - 登録: 救助が要り（`useRescueSituation`）、手持ち（EN 補給を許可された携行アイテム）がある時
 *   - 手持ちがない時の救助は、「リセット」の選択肢（`_choices/reset`）が担う
 * - 文言: アイテムのアイコン + 「使う」
 * - 選択時: 最古のものを使う（`Expedition-use-item`）
 *   - 受理の判定・効果は listener が担う。拒否されたら通知する（`Expedition-action-rejected`）
 */
export const useRescueChoice = (): void => {
  const { isRescuable, rescueItemKind } = useRescueSituation()
  /** 携行アイテムの store（選択時の手持ちの取得に使う） */
  const carriedItemStoreApi = useCarriedItemStoreApi()
  /** アイテムの使用・拒否の通知の event の発行に使う */
  const expeditionEventDispatcher = useExpeditionEventDispatcher()

  /** 手持ちのアイテムを使い、拒否されたら通知する */
  const rescue = useCallback(async () => {
    /** 使う手持ちのアイテム */
    const rescueItem = carriedItemStoreApi
      .getState()
      .carriedItems.find(canChargeEnergy)

    if (!rescueItem) return

    /** listener が使用を受理したか */
    const accepted = await expeditionEventDispatcher['Expedition-use-item']({
      itemId: rescueItem.id,
      usage: 'charge-energy',
    })

    // 拒否された: 拒否を通知する
    if (!accepted) {
      await expeditionEventDispatcher['Expedition-action-rejected'](undefined)
    }
  }, [carriedItemStoreApi, expeditionEventDispatcher])

  useEffectRegisterChoice(
    useMemo(
      () =>
        isRescuable && rescueItemKind
          ? {
              id: 'rescue',
              label: <>{getCarriedItemPresentation(rescueItemKind).icon}使う</>,
              order: 50,
            }
          : undefined,
      [isRescuable, rescueItemKind],
    ),
  )

  useChoiceSelectEventListener(
    'rescue',
    useCallback(() => void rescue(), [rescue]),
  )
}
