import { createPanelsStore } from './store'

/** 設定 → デバッグ → 選択肢の順に開いた store を作る */
const createOpenedStore = () => {
  const store = createPanelsStore()

  store.getState().show('settings')
  store.getState().show('debug')
  store.getState().show('choice')

  return store
}

/** 開いているパネルの id を奥から順に返す */
const getIds = (store: ReturnType<typeof createPanelsStore>) =>
  store.getState().panels.map(({ id }) => id)

describe('createPanelsStore', () => {
  it('開いた順に重ね、開いているパネルの表示で最前面へ出す', () => {
    const store = createOpenedStore()

    expect(getIds(store)).toEqual(['settings', 'debug', 'choice'])

    store.getState().togglePin('settings')
    store.getState().show('settings')

    expect(store.getState().panels).toEqual([
      { id: 'debug', pinned: false },
      { id: 'choice', pinned: false },
      { id: 'settings', pinned: true },
    ])
  })

  it('toggle は、最前面なら閉じ、奥なら最前面へ出し、閉じていれば開く', () => {
    const store = createOpenedStore()

    store.getState().toggle('settings')
    expect(getIds(store)).toEqual(['debug', 'choice', 'settings'])

    store.getState().toggle('settings')
    expect(getIds(store)).toEqual(['debug', 'choice'])

    store.getState().toggle('settings')
    expect(getIds(store)).toEqual(['debug', 'choice', 'settings'])
  })

  it('raise は、閉じたパネルを開き直さない', () => {
    const store = createOpenedStore()

    store.getState().raise('settings')
    expect(getIds(store)).toEqual(['debug', 'choice', 'settings'])

    store.getState().close('settings')
    store.getState().raise('settings')
    expect(getIds(store)).toEqual(['debug', 'choice'])
  })

  it('ピン留め中のパネルは、まとめて閉じる・最前面を閉じる操作で残る', () => {
    const store = createOpenedStore()

    store.getState().togglePin('choice')
    store.getState().closeTopUnpinned()
    expect(getIds(store)).toEqual(['settings', 'choice'])

    store.getState().closeUnpinned()
    expect(getIds(store)).toEqual(['choice'])

    store.getState().closeTopUnpinned()
    expect(getIds(store)).toEqual(['choice'])
  })

  it('閉じるとピン留めも外れる', () => {
    const store = createOpenedStore()

    store.getState().togglePin('choice')
    store.getState().close('choice')
    store.getState().show('choice')

    expect(store.getState().panels.at(-1)).toEqual({
      id: 'choice',
      pinned: false,
    })
  })
})
