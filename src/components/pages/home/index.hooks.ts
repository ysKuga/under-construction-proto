import { useRouter } from 'next/navigation'
import { useState } from 'react'

import {
  ACTION_DROP_END,
  useBoxBotActionDispatcher,
} from '@/components/samples/figure/box-bot'
import { useEventListener } from '@/hooks/event'
import { pagesPath } from '@/utils/$path'

import { useClickCount } from './_hooks/use-click-count'
import { useEffectPreloadExpedition } from './_hooks/use-effect-preload-expedition'
import { useIsOpen } from './_hooks/use-is-open'
import type { UseHomeReturn } from './index.types'

/**
 * Home の挙動
 *
 * - bot のクリックの度に輪を増やして跳ねさせ、最後のクリックでは着地したところで穴へ落とす
 * - bot が落ち終わったら `/expedition` へ遷移する
 */
export const useHome = (): UseHomeReturn => {
  const router = useRouter()
  /** bot と共有する EventTarget */
  const [eventTarget] = useState(() => new EventTarget())
  const { drop, jump } = useBoxBotActionDispatcher(eventTarget)

  const { isReady, ringCount } = useClickCount({
    eventTarget,
    onJump: () => void jump(),
  })
  const isOpen = useIsOpen({ isReady, onOpen: () => void drop() })

  // useEffect・event の購読のみ（戻り値なし）
  useEffectPreloadExpedition({ ringCount })
  useEventListener(
    ACTION_DROP_END,
    () => router.push(pagesPath.expedition.$url().path),
    { target: eventTarget },
  )

  return { eventTarget, isOpen, ringCount }
}
