'use client'

import { ListChecks } from 'lucide-react'

import { Panel } from '@/components/ui/panel'

import { CHOICE_PANEL_ID } from './index.constants'
import { useChoicePanelContent } from './index.hooks'

/**
 * 選択肢パネル（issue #393）
 *
 * - 各機能が登録した選択肢（`_choices/`）を並べ、選択を `Expedition-choice-select` で発行する
 * - 選択肢が現れた・入れ替わったら最前面へ開き、無くなったら閉じる（常駐の選択肢を除く）
 * - 操作の拒否（`Expedition-action-rejected`）で揺れる
 * - bot のいるマスのクリック（`Expedition-current-cell-click`）で開閉する
 */
export const ChoicePanelContent = () => {
  const { choices, contentRef } = useChoicePanelContent()

  return (
    <Panel icon={ListChecks} id={CHOICE_PANEL_ID} label="選択肢">
      <div className="flex flex-wrap gap-2" ref={contentRef}>
        {choices.length === 0 && (
          <p className="text-sm text-gray-500">選択肢なし</p>
        )}
        {choices.map(({ id, label, onSelect, pressed }) => (
          <button
            aria-pressed={pressed}
            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 aria-pressed:bg-gray-200"
            key={id}
            onClick={onSelect}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
    </Panel>
  )
}
