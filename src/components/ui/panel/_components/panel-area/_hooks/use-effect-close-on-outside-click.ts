import { useEffect } from 'react'

import { usePanelsStoreApi } from '../../../_stores'

/**
 * 外側のクリックで、ピン留めしていないパネルを全て閉じる
 *
 * - アイコン・パネル（他のパネルを含む）の中のクリックは外側として扱わない
 * - クリックされた要素の処理より先に閉じる（capture）。その処理がパネルを開いた時、後から閉じないようにするため
 */
export const useEffectCloseOnOutsideClick = (): void => {
  const panelsStoreApi = usePanelsStoreApi()

  useEffect(() => {
    // 外側のクリックで閉じる
    /** クリックが外側なら閉じる */
    const handleClick = (event: MouseEvent) => {
      const { areaElement, closeUnpinned } = panelsStoreApi.getState()
      /**
       * アイコン・パネルの中のクリックか
       *
       * - クリックで消えた要素（選択肢等）も中と判定するため、`contains` でなく発生時の経路で調べる
       */
      const isInside =
        areaElement !== null && event.composedPath().includes(areaElement)

      // 中のクリック: 閉じない
      if (isInside) return

      closeUnpinned()
    }

    document.addEventListener('click', handleClick, { capture: true })

    return () =>
      document.removeEventListener('click', handleClick, { capture: true })
  }, [panelsStoreApi])
}
