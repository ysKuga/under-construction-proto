import { LucideIcon } from 'lucide-react'
import { PropsWithChildren, RefObject } from 'react'

import { OpenPanel, PanelsState } from '../../_stores/panels/types'

export type PanelProps = PropsWithChildren<{
  /** 呼び出しボタンのアイコン */
  icon: LucideIcon
  /** パネルの識別子。他のパネルと重ならない値にする */
  id: OpenPanel['id']
  /** 見出し。呼び出しボタンの名前にも使う */
  label: string
}>

export type UsePanelReturn = {
  /** アイコンとパネルを入れる要素。マウント前は null */
  areaElement: PanelsState['areaElement']
  /** × のクリック時。パネルを閉じる */
  handleCloseClick: () => void
  /** 呼び出しボタンのクリック時。最前面なら閉じ、それ以外なら最前面へ表示する */
  handleIconClick: () => void
  /** パネル内のクリック時。最前面へ出す */
  handlePanelClick: () => void
  /** ピン留めボタンのクリック時。ピン留め ⇔ 解除を切り替える */
  handlePinClick: () => void
  /** 呼び出しボタン */
  iconButtonRef: RefObject<HTMLButtonElement | null>
  /** パネル */
  panelRef: RefObject<HTMLElement | null>
  /** ピン留めボタン */
  pinButtonRef: RefObject<HTMLButtonElement | null>
}
