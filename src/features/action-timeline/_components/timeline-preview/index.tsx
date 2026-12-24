import { cn } from '@/utils/cn'

import { PHASE_CLASS_NAME } from './index.constants'
import { useTimelinePreview } from './index.hooks'
import { TimelinePreviewProps } from './index.types'

/**
 * タイムラインの確認用の表示
 *
 * - スライダーで時刻を動かし、企図の段階の進みと記録を表示する
 * - 企図の行は、段階ごとに所要時間の長さで区切った横棒
 */
export const TimelinePreview = (props: TimelinePreviewProps) => {
  const { intents } = props
  const {
    currentTime,
    cursorPercent,
    emitted,
    endTime,
    getPhaseWidth,
    handleTimeChange,
  } = useTimelinePreview(props)

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <label className="flex items-center gap-2">
        時刻
        <input
          className="grow"
          max={endTime}
          min={0}
          onChange={handleTimeChange}
          type="range"
          value={currentTime}
        />
        <span className="w-16 text-right tabular-nums">
          {currentTime} / {endTime}
        </span>
      </label>
      <div className="relative flex flex-col gap-1">
        {intents.map((intent) => (
          <div className="flex items-center gap-2" key={intent.id}>
            <span className="w-8 shrink-0">{intent.id}</span>
            <div className="flex h-6 grow">
              {intent.phases.map(({ duration, phase }) => (
                <div
                  className={cn(
                    // 共通（色）: 段階ごとの色
                    PHASE_CLASS_NAME[phase],
                    // 共通（見た目）: 区切り線・文字
                    'overflow-hidden whitespace-nowrap border-r border-white text-xs',
                  )}
                  key={phase}
                  style={{ width: getPhaseWidth(duration) }}
                  title={`${phase} (${duration})`}
                >
                  {phase}
                </div>
              ))}
            </div>
          </div>
        ))}
        {/* 現在時刻の縦線。行の名前の列（w-8 + gap-2）を除いた幅で位置を決める */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-10 right-0"
        >
          <div
            className="absolute inset-y-0 w-px bg-black"
            style={{ left: `${cursorPercent}%` }}
          />
        </div>
      </div>
      <ol className="text-sm tabular-nums">
        {emitted.map(({ at, edge, intentId, phase }) => (
          <li key={`${intentId}-${phase}-${edge}`}>
            {at} {intentId} {phase} {edge}
          </li>
        ))}
      </ol>
    </div>
  )
}
