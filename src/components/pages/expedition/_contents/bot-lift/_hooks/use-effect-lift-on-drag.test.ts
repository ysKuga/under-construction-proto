import { renderHook } from '@testing-library/react'

import { useEffectLiftOnDrag } from './use-effect-lift-on-drag'

const mocks = vi.hoisted(() => ({
  elements: {} as Record<string, unknown>,
  liftBot: vi.fn<() => Promise<boolean>>(),
  playDrop: vi.fn<(actorId: string, options: { height: number }) => void>(),
  setTopOpen: vi.fn<(isTopOpen: boolean) => void>(),
}))

vi.mock(
  '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements',
  () => {
    const storeApi = { getState: () => ({ elements: mocks.elements }) }

    return { useActorElementsStoreApi: () => storeApi }
  },
)
vi.mock(
  '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle',
  () => {
    const handleRef = { current: { setTopOpen: mocks.setTopOpen } }

    return { useHexStageHandleRef: () => handleRef }
  },
)
vi.mock('../../../_events', () => {
  const dispatcher = { 'Expedition-lift-bot': mocks.liftBot }

  return { useExpeditionEventDispatcher: () => dispatcher }
})
vi.mock('../../../_performances/drop', () => ({
  usePlayDrop: () => mocks.playDrop,
}))

/** ポインタの操作を起こす */
const firePointer = async (
  type: string,
  clientY: number,
  target: EventTarget = window,
) => {
  target.dispatchEvent(
    new MouseEvent(type, { bubbles: true, clientX: 110, clientY }),
  )
  // 持ち上げの許可（非同期）を待つ
  await Promise.resolve()
  await Promise.resolve()
}

const setup = (isAllowed = true) => {
  const floor = document.createElement('div')
  const position = document.createElement('div')
  const body = document.createElement('div')
  const anchor = document.createElement('div')
  const shadow = document.createElement('div')
  const cell = document.createElement('button')
  /** マスのクリック */
  const onCellClick = vi.fn<() => void>()

  position.append(body, anchor)
  floor.append(cell, position)
  document.body.replaceChildren(floor)
  cell.addEventListener('click', onCellClick)

  // 等倍の半分で映る 56px の bot。画面上の y は 200〜228px
  vi.spyOn(anchor, 'offsetHeight', 'get').mockReturnValue(56)
  vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
    bottom: 228,
    height: 28,
    left: 100,
    right: 128,
    top: 200,
  } as DOMRect)
  mocks.elements = { player: { anchor, body, shadow } }
  mocks.liftBot.mockReset().mockResolvedValue(isAllowed)
  mocks.playDrop.mockReset()
  mocks.setTopOpen.mockReset()
  renderHook(() => useEffectLiftOnDrag())

  return { body, cell, onCellClick, shadow }
}

describe('useEffectLiftOnDrag', () => {
  // jsdom の MouseEvent に無いポインタの項目を補う
  beforeAll(() => {
    Object.assign(MouseEvent.prototype, { isPrimary: true, pointerId: 1 })
  })

  // クリックを止める処理は次のタスクで外れるため、次のテストへ残さない
  afterEach(() => new Promise((resolve) => setTimeout(resolve)))

  it('上へ動かした分だけ持ち上げ、離した高さから落とす', async () => {
    const { body, cell, onCellClick, shadow } = setup()

    await firePointer('pointerdown', 210, cell)
    await firePointer('pointermove', 160)
    expect(body.style.transform).toBe('translateY(-100px)')
    // 影が出始める 200px の半分の高さ
    expect(shadow).toHaveStyle({ opacity: '0.5' })
    expect(mocks.setTopOpen).toHaveBeenLastCalledWith(true)

    await firePointer('pointerup', 160)
    cell.click()
    expect(mocks.playDrop).toHaveBeenCalledWith('player', { height: 100 })
    expect(onCellClick).not.toHaveBeenCalled()
  })

  it('画面の上端より上・床より下へは動かさない', async () => {
    const { body, cell, shadow } = setup()

    await firePointer('pointerdown', 210, cell)
    await firePointer('pointermove', -500)
    expect(body.style.transform).toBe('translateY(-400px)')
    expect(shadow).toHaveStyle({ opacity: '0' })

    await firePointer('pointermove', 500)
    await firePointer('pointerup', 500)
    expect(body.style.transform).toBe('')
    expect(shadow).toHaveStyle({ opacity: '1' })
    expect(mocks.setTopOpen).toHaveBeenLastCalledWith(false)
    expect(mocks.playDrop).not.toHaveBeenCalled()
  })

  it('動かさずに離したら、マスのクリックとして扱う', async () => {
    const { body, cell, onCellClick } = setup()

    await firePointer('pointerdown', 210, cell)
    await firePointer('pointermove', 209)
    await firePointer('pointerup', 209)
    cell.click()
    expect(body.style.transform).toBe('')
    expect(onCellClick).toHaveBeenCalledTimes(1)
  })

  it('拒否された時・bot の外を押した時は持ち上げない', async () => {
    const { body, cell } = setup(false)

    await firePointer('pointerdown', 210, cell)
    await firePointer('pointermove', 160)
    await firePointer('pointerup', 160)
    expect(body.style.transform).toBe('')

    await firePointer('pointerdown', 300, cell)
    expect(mocks.liftBot).toHaveBeenCalledTimes(1)
  })
})
