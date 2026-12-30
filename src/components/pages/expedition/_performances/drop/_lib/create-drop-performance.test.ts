import { createDropPerformance } from './create-drop-performance'

const setup = () => {
  const anchor = document.createElement('div')
  const body = document.createElement('div')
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
    performance: createDropPerformance(setTopOpen),
    setTopOpen,
  }
}

describe('createDropPerformance', () => {
  it('画面のすぐ上から加速して落ち、着地で元へ戻す', () => {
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
})
