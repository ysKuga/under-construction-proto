import { act, fireEvent, render, screen } from '@testing-library/react'
import { PropsWithChildren, useState } from 'react'

import { PanelArea, PanelsStoreProvider } from '@/components/ui/panel'

import { useExpeditionEventDispatcher } from '../../../../../../_events'
import { ExpeditionEventContext } from '../../../../../../_events/_contexts/event-context'
import {
  PlayerActivityStoreProvider,
  usePlayerActivityStore,
} from '../../../../../../_stores/player-activity'

import { LookAround } from '.'

vi.unmock('zustand')

const mocks = vi.hoisted(() => ({
  panCamera: vi.fn<(ratio: { x: number; y: number }) => void>(),
  resetCameraPan: vi.fn<() => void>(),
}))

vi.mock(
  '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle',
  () => {
    const handleRef = { current: mocks }

    return { useHexStageHandleRef: () => handleRef }
  },
)
vi.mock('../../../../../../_stores/timeline', () => ({
  useTimelineStore: (
    selector: (state: { timeline: { active: unknown[] } }) => unknown,
  ) => selector({ timeline: { active: [] } }),
}))

/** listener（`ExpeditionEventListeners`）を含めず EventTarget のみ配布する */
const EventTargetProvider = (props: PropsWithChildren) => {
  const [eventTarget] = useState(() => new EventTarget())

  return (
    <ExpeditionEventContext.Provider value={eventTarget}>
      {props.children}
    </ExpeditionEventContext.Provider>
  )
}

/** bot の状態を変える操作 */
const BotControls = () => {
  const expeditionEventDispatcher = useExpeditionEventDispatcher()
  /** player の行為を切り替える */
  const setActivity = usePlayerActivityStore((state) => state.setActivity)

  return (
    <>
      <button onClick={() => setActivity('moving')} type="button">
        動かす
      </button>
      <button
        onClick={() =>
          expeditionEventDispatcher['Expedition-bot-lifted'](undefined)
        }
        type="button"
      >
        持ち上げる
      </button>
    </>
  )
}

/** ボタンをクリックする */
const click = async (name: string) => {
  // eslint-disable-next-line testing-library/no-unnecessary-act -- event の listener の非同期の処理を待つ
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }))
  })
}

/** 見回しを始めた状態で描画する */
const renderLooking = async () => {
  mocks.panCamera.mockReset()
  render(
    <PanelsStoreProvider>
      <EventTargetProvider>
        <PlayerActivityStoreProvider>
          <PanelArea />
          <LookAround />
          <BotControls />
        </PlayerActivityStoreProvider>
      </EventTargetProvider>
    </PanelsStoreProvider>,
  )
  await click('見回す')
  mocks.resetCameraPan.mockReset()
}

/** 矢印を包む要素 */
const queryArrows = () => screen.queryByRole('group', { name: '視点の移動' })

describe('LookAround', () => {
  it('双眼鏡で 8 方向の矢印を出し、押した方向へ視点をずらす', async () => {
    await renderLooking()

    expect(screen.getAllByRole('button', { name: /を見る$/ })).toHaveLength(8)

    await click('左下を見る')
    expect(mocks.panCamera).toHaveBeenCalledWith({ x: -0.25, y: 0.25 })
  })

  it.each([
    ['双眼鏡の再クリック', () => click('見回す')],
    [
      'Esc',
      async () => {
        fireEvent.keyDown(window, { key: 'Escape' })
      },
    ],
    ['bot の持ち上げ', () => click('持ち上げる')],
    ['bot の動き始め', () => click('動かす')],
  ])('%s で矢印を消し、視点を bot へ戻す', async (_, end) => {
    await renderLooking()
    await end()

    expect(queryArrows()).not.toBeInTheDocument()
    expect(mocks.resetCameraPan).toHaveBeenCalledTimes(1)
  })

  it('bot が動いている間は始められない', async () => {
    await renderLooking()
    await click('動かす')

    expect(screen.getByRole('button', { name: '見回す' })).toBeDisabled()
  })
})
