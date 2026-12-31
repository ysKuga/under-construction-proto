import { useEffect } from 'react'

/** bot を消す時に、ページ全体のカーソルを元へ戻す */
export const useEffectResetCursorOnUnmount = (): void => {
  // hover したままページを移ると pointerout が来ないため、カーソルを戻す
  useEffect(
    () => () => {
      document.body.style.cursor = 'auto'
    },
    [],
  )
}
