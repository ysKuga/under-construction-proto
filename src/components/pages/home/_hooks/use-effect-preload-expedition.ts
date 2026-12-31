import { useEffect } from 'react'

import type { UseHomeReturn } from '../index.types'

/**
 * bot がクリックされたら、遷移先（`/expedition`）の JS を先に読み込む
 *
 * - 落ちた後に、穴が開いたまま待つ時間を短くするため
 * - `/expedition` は動的なページで `loading.tsx` が無く、`router.prefetch` では読み込まれない
 *
 * @param options 足元の輪の数（bot をクリックした回数）
 */
export const useEffectPreloadExpedition = ({
  ringCount,
}: Pick<UseHomeReturn, 'ringCount'>): void => {
  /** bot が 1 回以上クリックされたか */
  const isClicked = ringCount > 0

  // クリックされたら、遷移先の JS を読み込む
  useEffect(() => {
    // クリックされていない: 何もしない
    if (!isClicked) return

    // 失敗しても、遷移する時に読み込み直されるため無視する
    import('@/components/pages/expedition').catch(() => {})
  }, [isClicked])
}
