import { expect, test } from 'vitest'

import { createActorsStore } from './store'
import { ActorsStore } from './types'

/** actorId ごとの現在セル */
const getCells = (store: ActorsStore) =>
  Object.fromEntries(
    Object.entries(store.getState().actors).map(([id, { cell }]) => [id, cell]),
  )

test('初期配置した actor の位置を持つ', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  expect(getCells(store)).toEqual({ player: { q: 0, r: 0 } })
})

test('moveActor で既存 actor の位置が更新される', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().moveActor('player', { q: 1, r: 0 })

  expect(store.getState().actors.player.cell).toEqual({ q: 1, r: 0 })
})

test('spawnActor で新規 actor が追加される', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().spawnActor('mob-1', { q: 2, r: 1 })

  expect(getCells(store)).toEqual({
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

  expect(getCells(store)).toEqual({ player: { q: 0, r: 0 } })
})

test('moveActor で kind に warp を指定すると移動種別が warp になる', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().moveActor('player', { q: 3, r: 1 }, { kind: 'warp' })

  expect(store.getState().actors.player.cell).toEqual({ q: 3, r: 1 })
  expect(store.getState().actors.player.moveKind).toBe('warp')
})

test('kind 省略の moveActor で移動種別が move に戻る', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().moveActor('player', { q: 3, r: 1 }, { kind: 'warp' })
  store.getState().moveActor('player', { q: 4, r: 1 })

  expect(store.getState().actors.player.moveKind).toBe('move')
})

test('初期配置した actor ごとに EventTarget を持つ', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  expect(store.getState().actors.player.eventTarget).toBeInstanceOf(EventTarget)
})

test('moveActor では EventTarget を作り直さない', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })
  const before = store.getState().actors.player.eventTarget

  store.getState().moveActor('player', { q: 1, r: 0 })

  expect(store.getState().actors.player.eventTarget).toBe(before)
})

test('spawnActor で EventTarget が追加され、despawnActor で取り除かれる', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().spawnActor('mob-1', { q: 2, r: 1 })

  expect(store.getState().actors['mob-1'].eventTarget).toBeInstanceOf(
    EventTarget,
  )

  store.getState().despawnActor('mob-1')

  expect(Object.keys(store.getState().actors)).toEqual(['player'])
})

test('setCurrentAction で今のアクションを設定し、undefined で消す', () => {
  const store = createActorsStore({
    'mob-1': { q: 2, r: 1 },
    player: { q: 0, r: 0 },
  })

  store.getState().setCurrentAction('player', 'move')
  store.getState().setCurrentAction('mob-1', 'move')
  store.getState().setCurrentAction('player', undefined)

  expect(store.getState().actors['mob-1'].currentAction).toBe('move')
  expect(store.getState().actors.player.currentAction).toBeUndefined()
})

test('配置されていない actorId の移動・アクションの設定では、actor を足さない', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })

  store.getState().moveActor('mob-1', { q: 1, r: 0 })
  store.getState().setCurrentAction('mob-1', 'move')

  expect(getCells(store)).toEqual({ player: { q: 0, r: 0 } })
})

test('既存 actorId の spawnActor では、EventTarget を引き継いで位置を更新する', () => {
  const store = createActorsStore({ player: { q: 0, r: 0 } })
  const before = store.getState().actors.player.eventTarget

  store.getState().spawnActor('player', { q: 2, r: 1 })

  expect(store.getState().actors.player.cell).toEqual({ q: 2, r: 1 })
  expect(store.getState().actors.player.eventTarget).toBe(before)
})
