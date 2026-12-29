import { expect, test } from 'vitest'

import { createActorElementsStore } from './store'

test('registerElement で actorId・種類ごとに DOM を登録できる', () => {
  const store = createActorElementsStore()
  const anchor = document.createElement('div')
  const container = document.createElement('div')

  store.getState().registerElement('player', 'anchor', anchor)
  store.getState().registerElement('player', 'container', container)

  expect(store.getState().elements.player?.anchor).toBe(anchor)
  expect(store.getState().elements.player?.container).toBe(container)
  expect(store.getState().elements['mob-1']).toBeUndefined()
})

test('registerElement に el=null を渡すと、その種類の登録だけが解除される', () => {
  const store = createActorElementsStore()
  const anchor = document.createElement('div')

  store.getState().registerElement('player', 'anchor', anchor)
  store
    .getState()
    .registerElement('player', 'container', document.createElement('div'))
  store.getState().registerElement('player', 'container', null)

  expect(store.getState().elements.player?.anchor).toBe(anchor)
  expect(store.getState().elements.player?.container).toBeUndefined()
})
