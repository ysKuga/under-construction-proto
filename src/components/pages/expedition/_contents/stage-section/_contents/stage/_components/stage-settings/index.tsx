'use client'

import { Settings } from 'lucide-react'

import { Panel } from '../../../../../../_components/panel'

import { StageSliders } from './_components/stage-sliders'

/**
 * 調整スライダーのパネル
 *
 * - 閉じてもスライダーの値（tilt の `defaultValue` 含む）を保つ
 */
export const StageSettings = () => (
  <Panel icon={Settings} id="stage-settings" label="設定">
    <StageSliders />
  </Panel>
)
