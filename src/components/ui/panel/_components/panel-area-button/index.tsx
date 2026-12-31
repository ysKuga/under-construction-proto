'use client'

import { ComponentProps } from 'react'
import { createPortal } from 'react-dom'

import { usePanelsStore } from '../../_stores'
import { AreaIconButton } from '../area-icon-button'

type PanelAreaButtonProps = {
  /** 押された状態か */
  pressed: boolean
} & Pick<
  ComponentProps<typeof AreaIconButton>,
  'disabled' | 'icon' | 'label' | 'onClick'
>

/**
 * パネルを持たない、オン・オフの切替ボタン
 *
 * - どこに置いても、`PanelArea` のアイコンの列へ並ぶ
 * - 列の中のクリックのため、開いているパネルは閉じない
 */
export const PanelAreaButton = (props: PanelAreaButtonProps) => {
  const { pressed, ...buttonProps } = props

  /** アイコンを入れる要素。マウント前は null */
  const areaElement = usePanelsStore((state) => state.areaElement)

  if (!areaElement) return null

  return createPortal(
    <AreaIconButton {...buttonProps} aria-pressed={pressed} />,
    areaElement,
  )
}
