import { act, fireEvent, render, screen } from '@testing-library/react'

import { PanelArea } from '@/components/ui/panel'

import { useGamePhaseStoreApi } from '../../../../../../_stores/game-phase'
import { ExpeditionProviders } from '../../../../../../index.providers'

import { SituationNotice } from '.'

vi.unmock('zustand')

/** `useRescueSituation` の戻り値（テストごとに変える） */
const mocks = vi.hoisted(() => ({ isRescuable: false }))

vi.mock(
  '../../../../../../_hooks/use-rescue-situation',
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useRescueSituation: () => ({
      isRescuable: mocks.isRescuable,
      rescueItemKind: undefined,
    }),
  }),
)

/** 文言の帯が表示中か */
const isShown = (message: string) =>
  screen.getByText(message).dataset.visible === 'true'

/** `SituationNotice` を描画し、状況を変える操作を返す */
const setup = () => {
  mocks.isRescuable = false
  /** 描画中に得た store api */
  const current = {} as {
    /** ゲームのフェーズの store */
    gamePhase: ReturnType<typeof useGamePhaseStoreApi>
  }

  /** store api を取り出す */
  const Probe = () => {
    Object.assign(current, { gamePhase: useGamePhaseStoreApi() })

    return null
  }

  /** 描画する内容 */
  const renderContents = () => (
    <ExpeditionProviders>
      <PanelArea />
      <SituationNotice />
      <Probe />
    </ExpeditionProviders>
  )
  const { rerender } = render(renderContents())

  return {
    /** bot がゴールセルの中心へ着く */
    arriveAtGoal: () =>
      act(() => {
        current.gamePhase.getState().reachGoal()
        current.gamePhase.getState().arriveAtGoal()
      }),
    /** EN 切れで救助が要るかを変える */
    setRescuable: (isRescuable: boolean) => {
      mocks.isRescuable = isRescuable
      rerender(renderContents())
    },
    /** 開始の演出を終える */
    startPlaying: () => act(() => current.gamePhase.getState().startPlaying()),
  }
}

/** 時間を進める */
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

/** 「目的」ボタン */
const getToggleButton = () => screen.getByRole('button', { name: '目的' })

describe('SituationNotice', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('開始の演出の後に目的を出し、4 秒で隠す', () => {
    const { startPlaying } = setup()

    expect(screen.queryByText('ゴールを探せ')).not.toBeInTheDocument()
    expect(getToggleButton()).toBeDisabled()

    startPlaying()
    advance(3999)
    expect(isShown('ゴールを探せ')).toBe(true)

    advance(1)
    expect(isShown('ゴールを探せ')).toBe(false)
  })

  it('EN 切れは解消するまで出し、解消したら目的を出さずに隠す', () => {
    const { setRescuable, startPlaying } = setup()

    startPlaying()
    setRescuable(true)
    advance(60_000)
    expect(isShown('EN 切れ')).toBe(true)

    setRescuable(false)
    expect(isShown('EN 切れ')).toBe(false)
    expect(screen.queryByText('ゴールを探せ')).not.toBeInTheDocument()

    fireEvent.click(getToggleButton())
    expect(isShown('ゴールを探せ')).toBe(true)
  })

  it('ゴールへ着いたらゴールを出し、4 秒で隠す', () => {
    const { arriveAtGoal, startPlaying } = setup()

    startPlaying()
    advance(3000)
    arriveAtGoal()
    advance(3999)
    expect(isShown('ゴール !')).toBe(true)

    advance(1)
    expect(isShown('ゴール !')).toBe(false)
  })

  it('帯のクリックで隠し、「目的」ボタンで出し入れする', () => {
    const { startPlaying } = setup()

    startPlaying()
    fireEvent.click(screen.getByText('ゴールを探せ'))
    expect(isShown('ゴールを探せ')).toBe(false)

    fireEvent.click(getToggleButton())
    expect(isShown('ゴールを探せ')).toBe(true)
    expect(getToggleButton()).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(getToggleButton())
    expect(isShown('ゴールを探せ')).toBe(false)
  })
})
