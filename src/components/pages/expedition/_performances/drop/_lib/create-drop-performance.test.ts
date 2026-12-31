import { createDropPerformance } from './create-drop-performance'

const setup = (height?: number) => {
  const anchor = document.createElement('div')
  const body = document.createElement('div')
  const shadow = document.createElement('div')
  const setArmsUp = vi.fn<(isUp: boolean) => void>()
  const setTopOpen = vi.fn<(isTopOpen: boolean) => void>()

  // 等倍の半分で映る 56px の actor。画面上の下端は 200px
  vi.spyOn(anchor, 'offsetHeight', 'get').mockReturnValue(56)
  vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
    bottom: 200,
    height: 28,
  } as DOMRect)

  return {
    elements: { anchor, body, shadow },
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

  it('遅い着地では跳ねず、潰れ、次に伸び、元の形へ収まる', () => {
    const { elements, getTransform, performance } = setup(25)
    /** 着地（165ms）からの経過時間での、横・縦の拡縮 */
    const getScaleAt = (elapsedMs: number) => {
      performance.render(165 + elapsedMs, elements)
      expect(getTransform()).toMatch(/^scale/)

      return (getTransform().match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number)
    }

    const [squashedX, squashedY] = getScaleAt(50)
    expect(squashedX).toBeGreaterThan(1)
    expect(squashedY).toBeLessThan(1)

    const [stretchedX, stretchedY] = getScaleAt(150)
    expect(stretchedX).toBeLessThan(1)
    expect(stretchedY).toBeGreaterThan(1)

    expect(getScaleAt(400)).toEqual([1, 1])
    expect(performance.durationMs).toBe(565)
  })

  it('速い着地では、潰れた後に 1 回跳ね、もう一度小さく潰れる', () => {
    const { elements, getTransform, performance } = setup(100)
    /** 着地（330ms）からの経過時間での見た目 */
    const getTransformAt = (elapsedMs: number) => {
      performance.render(330 + elapsedMs, elements)

      return getTransform()
    }
    /** 着地からの経過時間での、縦の拡縮 */
    const getScaleYAt = (elapsedMs: number) =>
      Number(getTransformAt(elapsedMs).match(/^scale\(.+, (.+)\)$/)?.[1])

    /** 最初の着地の潰れ */
    const firstScaleY = getScaleYAt(50)
    expect(firstScaleY).toBeLessThan(1)

    // 潰れ 100ms の後、198ms かけて 9px（高さの 9%）跳ねる
    expect(getTransformAt(199)).toBe('translateY(-9px)')

    /** 2 回目の着地の潰れ */
    const secondScaleY = getScaleYAt(348)
    expect(secondScaleY).toBeLessThan(1)
    expect(secondScaleY).toBeGreaterThan(firstScaleY)
  })

  it('弾みの大きさは、登場時の落下と同じ大きさで頭打ちになる', () => {
    /** 着地から 50ms 後の見た目 */
    const getLandedTransform = (fallEndMs: number, height?: number) => {
      const { elements, getTransform, performance } = setup(height)
      performance.render(fallEndMs + 50, elements)

      return getTransform()
    }

    // 400px からは 660ms、登場時は 1100ms で着地する
    expect(getLandedTransform(660, 400)).toBe(getLandedTransform(1100))
  })

  it('指定の高さから、間を置かずに落とす', () => {
    const { elements, getTransform, performance, setTopOpen } = setup(100)

    // 落下 330ms（高さの平方根 × 33）+ 潰れ 100ms + 跳ね 198ms + 収まり 300ms
    expect(performance.durationMs).toBe(928)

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

  it('一定の高さから影が現れ、着地に向けて大きく濃くなり、終わっても残る', () => {
    const { elements, performance } = setup()
    const { style } = elements.shadow
    /** 経過時間での影の大きさ */
    const getScaleAt = (elapsedMs: number) => {
      performance.render(elapsedMs, elements)

      return Number(style.scale)
    }

    // 落ち始める前・高さ 300px では出ない。影が出始める 200px は落ち始めから約 495ms
    expect(getScaleAt(0)).toBe(0)
    expect(getScaleAt(750)).toBe(0)

    /** 出始めた後の大きさ */
    const smallScale = getScaleAt(950)
    expect(smallScale).toBeGreaterThan(0)
    expect(Number(style.opacity)).toBeCloseTo(smallScale)
    expect(getScaleAt(1050)).toBeGreaterThan(smallScale)
    expect(getScaleAt(1100)).toBe(1)
    expect(style.opacity).toBe('1')

    performance.finish(elements)
    expect(style.opacity).toBe('1')
  })

  it('影が出始める高さより低い所からは、落ち始めから高さに応じた影を出す', () => {
    const { elements, performance } = setup(100)

    performance.render(0, elements)
    expect(Number(elements.shadow.style.scale)).toBeCloseTo(0.5)

    // 高さ 75px
    performance.render(165, elements)
    expect(Number(elements.shadow.style.scale)).toBeCloseTo(0.625)
  })

  it('着地の描画を通らずに終わっても、腕を下げる', () => {
    const { elements, performance, setArmsUp } = setup()

    performance.render(500, elements)
    performance.finish(elements)
    expect(setArmsUp).toHaveBeenLastCalledWith(false)
  })
})
