'use client'

import { Flag } from 'lucide-react'

import { PanelAreaButton } from '@/components/ui/panel'
import { cn } from '@/utils/cn'

import { StageNotice } from './_components/stage-notice'
import { useSituationNotice } from './index.hooks'

/**
 * 目的・EN 切れ・ゴールを知らせる帯と、出し直すボタン
 *
 * - 状況が変わるたびに帯を出す。EN 切れ以外は一定時間で隠す
 *   - EN 切れの解消時は、目的の帯を出さずに隠す
 * - 「目的」ボタン（パネルのアイコンの列へ並ぶ）で、今の状況の帯を出し入れする
 * - 帯は画面の左右の端まで広げ、anchor `--expedition-stage` の下端へ合わせる
 */
export const SituationNotice = () => {
  const { handleNoticeClick, handleToggleClick, notice, visible } =
    useSituationNotice()

  return (
    <>
      <PanelAreaButton
        disabled={!notice}
        icon={Flag}
        label="目的"
        onClick={handleToggleClick}
        pressed={visible}
      />
      {notice && (
        <div
          className={cn(
            // 共通（位置）: 画面の左右の端まで。下はパネルのアイコンの列（30px）の上まで
            'fixed inset-x-0 bottom-[calc(anchor(bottom)+36px)] z-20',
            // 共通（anchor）: ステージの下端を基準にする
            '[position-anchor:--expedition-stage]',
            // 共通（pointer-events）: 隠れている間、下のマスのクリックを通す
            'pointer-events-none',
          )}
        >
          <StageNotice
            onClick={handleNoticeClick}
            tone={notice.tone}
            visible={visible}
          >
            {notice.message}
          </StageNotice>
        </div>
      )}
    </>
  )
}
