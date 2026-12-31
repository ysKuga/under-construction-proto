'use client'

import { useItemStore } from '../../../../_stores/items'
import { DEBUG_CONTROL_CLASS_NAME } from '../../index.constants'

/**
 * EN スポットの残量を初期値へ戻すボタン
 *
 * - 補給の確認を繰り返すため。拾ったアイテム・EN・位置は戻さない
 */
export const SpotStockRestoreButton = () => {
  /** スポットの残量を初期値へ戻す */
  const restoreSpotStocks = useItemStore((state) => state.restoreSpotStocks)

  return (
    <button
      className={DEBUG_CONTROL_CLASS_NAME}
      onClick={restoreSpotStocks}
      type="button"
    >
      スポット残量を戻す
    </button>
  )
}
