import { act, renderHook } from '@testing-library/react'

import { PanelsStoreProvider, usePanelsStoreApi } from '@/components/ui/panel'

import { CHOICE_PANEL_ID } from '../index.constants'
import { Choice } from '../index.types'

import { useEffectOpenOnChoicesChange } from './use-effect-open-on-choices-change'

vi.unmock('zustand')

/** 常駐の選択肢 */
const residentChoice: Choice = {
  id: 'resident',
  label: '常駐',
  onSelect: () => {},
  resident: true,
}
/** 常駐でない選択肢 */
const choice: Choice = { id: 'choice', label: '選択肢', onSelect: () => {} }

/** 常駐の選択肢だけがある状態で描画する */
const setup = () => {
  const { rerender, result } = renderHook(
    ({ choices }: { choices: Choice[] }) => {
      useEffectOpenOnChoicesChange(choices)

      return usePanelsStoreApi()
    },
    {
      initialProps: { choices: [residentChoice] },
      wrapper: PanelsStoreProvider,
    },
  )

  return {
    /** パネルが開いているか */
    isOpen: () =>
      result.current.getState().panels.some(({ id }) => id === CHOICE_PANEL_ID),
    /** パネルの開閉の store */
    panelsStoreApi: result.current,
    /** 選択肢を差し替えて描画し直す */
    setChoices: (choices: Choice[]) => rerender({ choices }),
  }
}

describe('useEffectOpenOnChoicesChange', () => {
  it('常駐の選択肢だけでは開かず、他の選択肢の有無で開閉する', () => {
    const { isOpen, setChoices } = setup()

    expect(isOpen()).toBe(false)

    setChoices([choice, residentChoice])
    expect(isOpen()).toBe(true)

    setChoices([residentChoice])
    expect(isOpen()).toBe(false)
  })

  it('手で開いた後、常駐の選択肢だけが変わっても閉じない', () => {
    const { isOpen, panelsStoreApi, setChoices } = setup()

    act(() => panelsStoreApi.getState().show(CHOICE_PANEL_ID))
    setChoices([{ ...residentChoice, id: 'resident-2' }])
    expect(isOpen()).toBe(true)

    setChoices([])
    expect(isOpen()).toBe(true)
  })
})
