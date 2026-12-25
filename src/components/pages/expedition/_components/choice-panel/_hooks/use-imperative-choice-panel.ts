import { ForwardedRef, RefObject, useImperativeHandle } from 'react'

import { ChoicePanelHandle, UseChoicePanelReturn } from '../index.types'

/**
 * パネルを揺らす・開閉する命令を呼び出し元へ公開する
 *
 * - 開閉は、操作を始めた時点の開閉で切り替える（`useOpenAtInputStartRef`）
 * - 揺れは Web Animations API で再生する。再生中に呼ばれても最初から再生し直す
 * - `transform` でなく `translate` を動かす（`BotBubble` の揺れと同じ動き）
 * - 閉じている間は揺れが見えない
 *
 * @param ref 呼び出し元の ref
 * @param panelOpen パネルの開閉
 * @param openAtInputStartRef 操作を始めた時点でパネルが開いていたか
 */
export const useImperativeChoicePanel = (
  ref: ForwardedRef<ChoicePanelHandle>,
  panelOpen: Pick<UseChoicePanelReturn, 'close' | 'popoverRef' | 'toggle'>,
  openAtInputStartRef: RefObject<boolean>,
): void => {
  const { close, popoverRef, toggle } = panelOpen

  useImperativeHandle(
    ref,
    () => ({
      shake: () => {
        popoverRef.current?.animate(
          [
            { translate: '0' },
            { translate: '-4px' },
            { translate: '4px' },
            { translate: '-4px' },
            { translate: '4px' },
            { translate: '0' },
          ],
          { duration: 400, easing: 'ease-in-out' },
        )
      },
      toggle: () => {
        // 操作の開始時に開いていた: 閉じる（ブラウザが先に閉じていても開き直さない）
        if (openAtInputStartRef.current) {
          close()

          return
        }

        toggle()
      },
    }),
    [close, openAtInputStartRef, popoverRef, toggle],
  )
}
