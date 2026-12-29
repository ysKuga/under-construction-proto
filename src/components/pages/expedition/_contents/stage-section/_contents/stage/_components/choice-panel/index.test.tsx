import { act, fireEvent, renderHook, screen } from '@testing-library/react'
import { PropsWithChildren } from 'react'

import { PanelArea } from '@/components/ui/panel'
import { pushKeyLayer } from '@/hooks/use-key-layer'

import { useExpeditionEventDispatcher } from '../../../../../../_events'
import { useChoicesStoreApi } from '../../../../../../_stores/choices'
import { ExpeditionProviders } from '../../../../../../index.providers'

import { ChoicePanelContent } from '.'

vi.unmock('zustand')

/** パネルの描画に要る Provider 群・アイコンの列と、外側のクリックに使うボタン */
const Wrapper = (props: PropsWithChildren) => (
  <ExpeditionProviders>
    <PanelArea />
    <ChoicePanelContent />
    <button type="button">マス</button>
    {props.children}
  </ExpeditionProviders>
)

/** ポインターの押下からクリックまでを行う */
const click = (name: string) => {
  /** 対象のボタン */
  const button = screen.getByRole('button', { name })

  fireEvent.pointerDown(button)
  fireEvent.click(button)
}

/** 選択肢パネルを描画し、選択肢の登録と bot のいるマスのクリックをできるようにする */
const renderChoicePanel = () => {
  const { result } = renderHook(
    () => ({
      choicesStoreApi: useChoicesStoreApi(),
      expeditionEventDispatcher: useExpeditionEventDispatcher(),
    }),
    { wrapper: Wrapper },
  )

  return {
    /** bot のいるマスをクリックする。外側のクリックの後に event が届く */
    clickCurrentCell: async () => {
      click('マス')
      await act(() =>
        result.current.expeditionEventDispatcher[
          'Expedition-current-cell-click'
        ](undefined),
      )
    },
    /** 選択肢を登録する */
    register: (...ids: string[]) =>
      act(() =>
        ids.forEach((id, order) =>
          result.current.choicesStoreApi
            .getState()
            .register({ id, label: id, order }),
        ),
      ),
    /** 選択肢の登録を外す */
    unregister: (id: string) =>
      act(() => result.current.choicesStoreApi.getState().unregister(id)),
  }
}

/** パネルが開いているか */
const isOpen = () => screen.queryByRole('region', { name: '選択肢' }) !== null

describe('ChoicePanelContent', () => {
  beforeEach(() => {
    // 動きを減らす設定にし、登場時の演出を行わない（jsdom は matchMedia を持たない）
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
  })

  it('選択肢が現れたら開き、無くなったら閉じる', () => {
    const { register, unregister } = renderChoicePanel()

    expect(isOpen()).toBe(false)

    register('execute')
    expect(isOpen()).toBe(true)

    unregister('execute')
    expect(isOpen()).toBe(false)
  })

  it('閉じた後、選択肢が増えただけでは開かず、全て入れ替わったら開く', () => {
    const { register } = renderChoicePanel()

    register('execute')
    click('選択肢を閉じる')

    register('rescue')
    expect(isOpen()).toBe(false)

    register('execute', 'rescue')
    expect(isOpen()).toBe(true)
  })

  it('ピン留め中は、選択肢が無くなっても閉じない', () => {
    const { register, unregister } = renderChoicePanel()

    register('execute')
    click('ピン留め')
    unregister('execute')

    expect(isOpen()).toBe(true)
    expect(screen.getByText('選択肢なし')).toBeInTheDocument()
  })

  it('bot のいるマスのクリックで開閉する', async () => {
    const { clickCurrentCell } = renderChoicePanel()

    await clickCurrentCell()
    expect(isOpen()).toBe(true)

    // 外側のクリックとして先に閉じても、開き直さない
    await clickCurrentCell()
    expect(isOpen()).toBe(false)

    await clickCurrentCell()
    expect(isOpen()).toBe(true)
  })

  it('選択肢の出現で開いた時、先に積まれた Esc の層より先に閉じる', () => {
    /** 経路のキャンセルの代わりの処理 */
    const lower = vi.fn<() => void>()
    const { register } = renderChoicePanel()
    const removeLayer = pushKeyLayer('Escape', lower)

    register('execute')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(isOpen()).toBe(false)
    expect(lower).not.toHaveBeenCalled()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(lower).toHaveBeenCalledTimes(1)

    removeLayer()
  })
})
