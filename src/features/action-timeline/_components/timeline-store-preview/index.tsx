import { useTimelineStorePreview } from './index.hooks'

/**
 * タイムラインの store の確認用の表示
 *
 * - ボタンで企図を時計の現在時刻から始め、進行中の段階と記録を表示する
 */
export const TimelineStorePreview = () => {
  const { active, addIntent, log } = useTimelineStorePreview()

  return (
    <div className="flex flex-col items-start gap-4">
      <button
        className="rounded border px-3 py-1"
        onClick={addIntent}
        type="button"
      >
        企図を追加
      </button>
      <section>
        <h2 className="font-bold">進行中</h2>
        <ul data-testid="active">
          {active.map(({ intent, phaseEndsAt, phaseIndex }) => (
            <li key={intent.id}>
              {intent.id}: {intent.phases[phaseIndex].phase}（
              {Math.round(phaseEndsAt)} まで）
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-bold">記録</h2>
        <ol data-testid="log">
          {log.map(({ at, edge, intentId, phase }) => (
            <li key={`${intentId}-${phase}-${edge}`}>
              {Math.round(at)}: {intentId} の {phase} を
              {edge === 'start' ? '始めた' : '終えた'}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
