import { act, renderHook } from '@testing-library/react'
import { PropsWithChildren } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { useEffectMoveEnd } from '../_hooks/use-effect-move-end'
import { ActorsStoreProvider, useActorsStoreApi } from '../_stores/actors'

vi.unmock('zustand')

const Wrapper = (props: PropsWithChildren) => (
  <ActorsStoreProvider
    initialActors={{ mob: { q: 1, r: 1 }, player: { q: 0, r: 0 } }}
  >
    {props.children}
  </ActorsStoreProvider>
)

const setup = () => {
  const onMoveEnd = vi.fn<() => void>()
  const { result } = renderHook(
    () => {
      useEffectMoveEnd('player', onMoveEnd)

      return useActorsStoreApi()
    },
    { wrapper: Wrapper },
  )

  return { actorsStoreApi: result.current, onMoveEnd }
}

describe('useEffectMoveEnd', () => {
  it('対象 actor の移動中の項目が外れた時のみ知らせる', () => {
    const { actorsStoreApi, onMoveEnd } = setup()
    const { endMove, moveActor } = actorsStoreApi.getState()

    // 移動中でない時の endMove: 外れていないため知らせない
    act(() => endMove('player'))
    expect(onMoveEnd).not.toHaveBeenCalled()

    // 他の actor の移動の終了: 知らせない
    act(() => moveActor('mob', { q: 1, r: 2 }))
    act(() => endMove('mob'))
    expect(onMoveEnd).not.toHaveBeenCalled()

    act(() => moveActor('player', { q: 0, r: 1 }))
    expect(onMoveEnd).not.toHaveBeenCalled()

    act(() => endMove('player'))
    expect(onMoveEnd).toHaveBeenCalledTimes(1)
  })
})
