import { expect, test } from 'vitest'

import { createActorsStore } from './store'

test('初期配置した actor の位置を持つ', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  expect(store.getState().actors).toEqual({ player: { q: 0, r: 0 } })
})

test('moveActor で既存 actor の位置が更新される', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().moveActor('player', { q: 1, r: 0 })

  expect(store.getState().actors.player).toEqual({ q: 1, r: 0 })
})

test('spawnActor で新規 actor が追加される', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().spawnActor('mob-1', { q: 2, r: 1 })

  expect(store.getState().actors).toEqual({
    'mob-1': { q: 2, r: 1 },
    player: { q: 0, r: 0 },
  })
})

test('despawnActor で actor が取り除かれる', () => {
  const store = createActorsStore({
    'mob-1': { q: 2, r: 1 },
    player: { q: 0, r: 0 },
  })

  store.getState().despawnActor('mob-1')

  expect(store.getState().actors).toEqual({ player: { q: 0, r: 0 } })
})

test('registerOverlayContainer で actorId ごとにコンテナ DOM を登録できる', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })
  const el = document.createElement('div')

  store.getState().registerOverlayContainer('player', el)

  expect(store.getState().overlayContainers.player).toBe(el)
})

test('registerOverlayContainer に el=null を渡すと登録が解除される', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })
  const el = document.createElement('div')

  store.getState().registerOverlayContainer('player', el)
  store.getState().registerOverlayContainer('player', null)

  expect(store.getState().overlayContainers).toEqual({})
})

test('registerOverlayAnchor で actorId ごとにアンカー DOM を登録・解除できる', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })
  const el = document.createElement('div')

  store.getState().registerOverlayAnchor('player', el)

  expect(store.getState().overlayAnchors.player).toBe(el)

  store.getState().registerOverlayAnchor('player', null)

  expect(store.getState().overlayAnchors).toEqual({})
})

test('moveActor で kind に warp を指定すると移動種別が warp になる', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().moveActor('player', { q: 3, r: 1 }, { kind: 'warp' })

  expect(store.getState().actors.player).toEqual({ q: 3, r: 1 })
  expect(store.getState().moveKinds.player).toBe('warp')
})

test('kind 省略の moveActor で移動種別が move に戻る', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().moveActor('player', { q: 3, r: 1 }, { kind: 'warp' })
  store.getState().moveActor('player', { q: 4, r: 1 })

  expect(store.getState().moveKinds.player).toBe('move')
})

test('初期配置した actor ごとに EventTarget を持つ', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  expect(store.getState().eventTargets.player).toBeInstanceOf(EventTarget)
})

test('moveActor では EventTarget を作り直さない', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })
  const before = store.getState().eventTargets.player

  store.getState().moveActor('player', { q: 1, r: 0 })

  expect(store.getState().eventTargets.player).toBe(before)
})

test('spawnActor で EventTarget が追加され、despawnActor で取り除かれる', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().spawnActor('mob-1', { q: 2, r: 1 })

  expect(store.getState().eventTargets['mob-1']).toBeInstanceOf(EventTarget)

  store.getState().despawnActor('mob-1')

  expect(Object.keys(store.getState().eventTargets)).toEqual(['player'])
})

test('setCurrentAction で今のアクションを設定し、undefined で消す', () => {
  const store = createActorsStore({
    'mob-1': { q: 2, r: 1 },
    player: { q: 0, r: 0 },
  })

  store.getState().setCurrentAction('player', 'move')
  store.getState().setCurrentAction('mob-1', 'move')
  store.getState().setCurrentAction('player', undefined)

  expect(store.getState().currentActions).toEqual({ 'mob-1': 'move' })
})

test('despawnActor で今のアクションも取り除かれる', () => {
  const store = createActorsStore({ 'mob-1': { q: 2, r: 1 } })

  store.getState().setCurrentAction('mob-1', 'move')
  store.getState().despawnActor('mob-1')

  expect(store.getState().currentActions).toEqual({})
})
