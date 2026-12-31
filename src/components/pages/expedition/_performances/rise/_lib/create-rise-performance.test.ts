import { createRisePerformance } from './create-rise-performance'

const setup = () => {
  const anchor = document.createElement('div')
  const body = document.createElement('div')
  const position = document.createElement('div')
  const setTopOpen = vi.fn<(isTopOpen: boolean) => void>()

  position.append(body, anchor)

  // 等倍の半分で映る 56px の actor。画面上の下端は 200px
  vi.spyOn(anchor, 'offsetHeight', 'get').mockReturnValue(56)
  vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
    bottom: 200,
    height: 28,
  } as DOMRect)

  return {
    elements: { anchor, body },
    /** 床からの高さ */
    getHeight: () => Number(position.style.getPropertyValue('--actor-height')),
    performance: createRisePerformance({ setTopOpen }),
    setTopOpen,
  }
}

describe('createRisePerformance', () => {
  it('床から加速して画面のすぐ上まで上がり、終わっても床へ戻さない', () => {
    const { elements, getHeight, performance, setTopOpen } = setup()

    performance.render(0, elements)
    expect(getHeight()).toBe(0)
    expect(setTopOpen).toHaveBeenLastCalledWith(true)

    // 半分の時間では、距離（拡縮を除いて 400px）の 1/4 まで上がる
    performance.render(350, elements)
    expect(getHeight()).toBe(100)

    performance.finish(elements)
    expect(getHeight()).toBe(400)
    expect(setTopOpen).toHaveBeenLastCalledWith(false)
  })

  it('一度も描かずに終わっても、画面の上へ出す', () => {
    const { elements, getHeight, performance } = setup()

    performance.finish(elements)
    expect(getHeight()).toBe(400)
  })
})
