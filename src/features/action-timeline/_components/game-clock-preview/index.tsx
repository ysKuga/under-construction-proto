import { cn } from '@/utils/cn'

import { TIME_SCALE_OPTIONS } from './index.constants'
import { useGameClockPreview } from './index.hooks'

/**
 * 時計の確認用の表示
 *
 * - 進行速度を切り替え、時刻の進みの変化を表示する
 */
export const GameClockPreview = () => {
  const { reset, setTimeScale, timeRef, timeScale } = useGameClockPreview()

  return (
    <div className="flex flex-col items-start gap-4">
      <output className="text-4xl tabular-nums" ref={timeRef} />
      <div className="flex gap-2">
        {TIME_SCALE_OPTIONS.map(({ label, value }) => (
          <button
            aria-pressed={timeScale === value}
            className={cn(
              // 共通（見た目）: 枠・余白
              'rounded border px-3 py-1',
              // 選択中: 塗りつぶす
              'aria-pressed:bg-slate-800 aria-pressed:text-white',
            )}
            key={value}
            onClick={() => setTimeScale(value)}
            type="button"
          >
            {label}（×{value}）
          </button>
        ))}
        <button
          className="rounded border px-3 py-1"
          onClick={reset}
          type="button"
        >
          リセット
        </button>
      </div>
    </div>
  )
}
