import { PropsWithChildren } from 'react'

import { cn } from '@/utils/cn'

import { band, exits, tones } from './index.css'

type StageNoticeProps = PropsWithChildren<{
  /** 消える動き */
  exit?: keyof typeof exits
  /** 帯のクリック時の処理（隠す） */
  onClick: () => void
  /** 状況ごとの配色 */
  tone: keyof typeof tones
  /** 表示するか。`false` にすると消える動きの後に隠れる */
  visible: boolean
}>

/**
 * 目的・対応するべきこと等を、端的な文で知らせる帯
 *
 * - 表示のみ。出す・隠すの判断は使う側が持つ
 * - 置いた要素の幅いっぱいに広がる。位置は使う側が決める
 * - 隠れている間は、下の要素のクリックを妨げない
 *   - 位置決めで包む要素にも `pointer-events-none` が要る
 */
export const StageNotice = (props: StageNoticeProps) => {
  const { children, exit = 'fade', onClick, tone, visible } = props

  return (
    // 滑って消える帯を枠の外へ出さない
    <output className="pointer-events-none block overflow-hidden">
      <button
        className={cn(
          // 共通（配置）: 幅いっぱい
          'block w-full px-4 py-2',
          // 共通（pointer-events）: 枠で切ったクリックを受ける
          'pointer-events-auto',
          // 共通（文字）: 中央の太字
          'text-center text-sm font-bold',
          // 共通（背景）: 流れるグラデーション
          band,
          // 共通（配色）: 状況ごと
          tones[tone],
          // 隠す時: 消える動き
          exits[exit],
        )}
        data-visible={visible}
        onClick={onClick}
        type="button"
      >
        {children}
      </button>
    </output>
  )
}
