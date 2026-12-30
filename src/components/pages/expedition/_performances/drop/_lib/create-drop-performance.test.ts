import { createDropPerformance } from './create-drop-performance'

const setup = (height?: number) => {
  const anchor = document.createElement('div')
  const body = document.createElement('div')
  const setArmsUp = vi.fn<(isUp: boolean) => void>()
  const setTopOpen = vi.fn<(isTopOpen: boolean) => void>()

  // 等倍の半分で映る 56px の actor。画面上の下端は 200px
  vi.spyOn(anchor, 'offsetHeight', 'get').mockReturnValue(56)
  vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
    bottom: 200,
    height: 28,
  } as DOMRect)

  return {
    elements: { anchor, body },
    /** 本体の位置 */
    getTransform: () => body.style.transform,
    performance: createDropPerformance({
      height,
      id: 'drop',
      setArmsUp,
      setTopOpen,
    }),
    setArmsUp,
    setTopOpen,
  }
}

describe('createDropPerformance', () => {
  it('画面のすぐ上から加速して落ち、終わりで元へ戻す', () => {
    const { elements, getTransform, performance, setTopOpen } = setup()

    performance.render(0, elements)
    expect(getTransform()).toBe('translateY(-200vh)')

    // 落下の半分の時間では、距離（拡縮を除いて 400px）の 1/4 まで落ちる
    performance.render(750, elements)
    expect(getTransform()).toBe('translateY(-300px)')
    expect(setTopOpen).toHaveBeenLastCalledWith(true)

    performance.finish(elements)
    expect(getTransform()).toBe('')
    expect(setTopOpen).toHaveBeenLastCalledWith(false)
  })

  it('着地で潰れ、次に伸び、元の形へ収まる', () => {
    const { elements, getTransform, performance } = setup()
    /** 着地からの経過時間での、横・縦の拡縮 */
    const getScaleAt = (elapsedMs: number) => {
      performance.render(1100 + elapsedMs, elements)

      return (getTransform().match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number)
    }

    const [squashedX, squashedY] = getScaleAt(60)
    expect(squashedX).toBeGreaterThan(1)
    expect(squashedY).toBeLessThan(1)

    const [stretchedX, stretchedY] = getScaleAt(180)
    expect(stretchedX).toBeLessThan(1)
    expect(stretchedY).toBeGreaterThan(1)

    expect(getScaleAt(500)).toEqual([1, 1])
  })

  it('指定の高さから、間を置かずに落とす', () => {
    const { elements, getTransform, performance, setTopOpen } = setup(100)

    // 落下 330ms（高さの平方根 × 33）+ 弾み 500ms
    expect(performance.durationMs).toBe(830)

    performance.render(0, elements)
    expect(getTransform()).toBe('translateY(-100px)')
    expect(setTopOpen).toHaveBeenLastCalledWith(true)

    performance.render(165, elements)
    expect(getTransform()).toBe('translateY(-75px)')
  })

  it('落ち始めで腕を上げ、着地で 1 回だけ下げる', () => {
    const { elements, performance, setArmsUp } = setup()

    performance.render(0, elements)
    expect(setArmsUp).not.toHaveBeenCalled()

    performance.render(500, elements)
    performance.render(1000, elements)
    expect(setArmsUp.mock.calls).toEqual([[true]])

    performance.render(1200, elements)
    performance.finish(elements)
    expect(setArmsUp.mock.calls).toEqual([[true], [false]])
  })

  it('着地の描画を通らずに終わっても、腕を下げる', () => {
    const { elements, performance, setArmsUp } = setup()

    performance.render(500, elements)
    performance.finish(elements)
    expect(setArmsUp).toHaveBeenLastCalledWith(false)
  })
})
