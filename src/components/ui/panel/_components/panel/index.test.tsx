import { fireEvent, render, screen } from '@testing-library/react'
import { Bug, Settings } from 'lucide-react'
import { Profiler, useState } from 'react'

import { PanelsStoreProvider } from '../../_stores'
import { PanelArea } from '../panel-area'

import { Panel } from '.'

vi.unmock('zustand')

/** クリックすると自身が消えるボタン（選択すると無くなる選択肢の代わり） */
const VanishingButton = () => {
  /** 表示しているか */
  const [visible, setVisible] = useState(true)

  return visible ? (
    <button onClick={() => setVisible(false)} type="button">
      消える
    </button>
  ) : null
}

/** ボタンをクリックする */
const click = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }))

/** 設定 → デバッグの順に開いた状態で描画する */
const renderOpened = () => {
  render(
    <PanelsStoreProvider>
      <button type="button">外側</button>
      <PanelArea />
      <Panel icon={Settings} id="settings" label="設定">
        <input aria-label="tilt" defaultValue="30" />
      </Panel>
      <Panel icon={Bug} id="debug" label="デバッグ">
        <VanishingButton />
      </Panel>
    </PanelsStoreProvider>,
  )
  click('設定')
  click('デバッグ')
}

/** 呼び出しボタンの `aria-expanded` から、開いているパネルの名前を返す */
const getOpenLabels = () =>
  ['設定', 'デバッグ'].filter(
    (name) =>
      screen.getByRole('button', { name }).getAttribute('aria-expanded') ===
      'true',
  )

/** パネルのずれと重なり順を返す */
const getLayout = (name: string) => {
  const { translate, zIndex } = screen.getByRole('region', { name }).style

  return { translate, zIndex }
}

describe('Panel', () => {
  it('開閉・最前面へ出す・ピン留めで再レンダリングしない', () => {
    /** レンダリングの通知 */
    const handleRender = vi.fn<() => void>()

    render(
      <PanelsStoreProvider>
        <Profiler id="panels" onRender={handleRender}>
          <PanelArea />
          <Panel icon={Settings} id="settings" label="設定" />
          <Panel icon={Bug} id="debug" label="デバッグ" />
        </Profiler>
      </PanelsStoreProvider>,
    )
    handleRender.mockClear()

    click('設定')
    click('デバッグ')
    click('設定')
    fireEvent.click(screen.getAllByRole('button', { name: 'ピン留め' })[0])
    click('デバッグを閉じる')

    expect(getOpenLabels()).toEqual(['設定'])
    expect(handleRender).not.toHaveBeenCalled()
  })

  it('奥のパネル内のクリックで最前面へ出し、位置も入れ替える', () => {
    renderOpened()

    expect(getLayout('設定')).toEqual({ translate: '6px 0px', zIndex: '0' })
    expect(getLayout('デバッグ')).toEqual({ translate: '0px 6px', zIndex: '1' })

    fireEvent.click(screen.getByLabelText('tilt'))

    expect(getLayout('設定')).toEqual({ translate: '0px 6px', zIndex: '1' })
    expect(getLayout('デバッグ')).toEqual({ translate: '6px 0px', zIndex: '0' })
  })

  it('押している間に他のパネルが最前面へ出たら、離しても覆わない', () => {
    renderOpened()
    click('設定')
    /** 設定パネル内のスライダーの代わり */
    const input = screen.getByLabelText('tilt')

    fireEvent.pointerDown(input)
    click('デバッグ')
    fireEvent.click(input)
    expect(getLayout('デバッグ').zIndex).toBe('1')

    // 次のクリックでは最前面へ出す
    fireEvent.pointerDown(input)
    fireEvent.click(input)
    expect(getLayout('設定').zIndex).toBe('1')
  })

  it('× で閉じ、パネル内のクリックとして開き直さない。中身の値は残る', () => {
    renderOpened()
    fireEvent.change(screen.getByLabelText('tilt'), { target: { value: '50' } })

    click('設定を閉じる')

    expect(getOpenLabels()).toEqual(['デバッグ'])
    expect(screen.getByLabelText<HTMLInputElement>('tilt').value).toBe('50')
  })

  it('外側のクリックで、ピン留めしていないパネルのみ閉じる', () => {
    renderOpened()
    fireEvent.click(screen.getAllByRole('button', { name: 'ピン留め' })[0])

    click('外側')

    expect(getOpenLabels()).toEqual(['設定'])
  })

  it('外側のクリックの処理で開いたパネルは、そのまま開いている', () => {
    renderOpened()
    screen
      .getByRole('button', { name: '外側' })
      .addEventListener('click', () => click('設定'))

    click('外側')

    expect(getOpenLabels()).toEqual(['設定'])
  })

  it('クリックで消えた要素は、外側のクリックとして扱わない', () => {
    renderOpened()

    click('消える')

    expect(getOpenLabels()).toEqual(['設定', 'デバッグ'])
  })

  it('Esc で最前面から 1 つずつ閉じる', () => {
    renderOpened()
    // 先に開いた設定を最前面へ出す
    click('設定')

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(getOpenLabels()).toEqual(['デバッグ'])

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(getOpenLabels()).toEqual([])
  })
})
