import { createActorElementsStore } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements/store'
import {
  createGameClockStore,
  createTimelineStore,
} from '@/features/action-timeline'

import { isPerforming } from '../../_lib/is-performing'
import { ActorPerformance } from '../types'

import { playPerformance } from './play-performance'

/** 対象の actor */
const ACTOR_ID = 'bot'

const setup = () => {
  const stores = {
    actorElementsStore: createActorElementsStore(),
    clock: createGameClockStore(),
    timeline: createTimelineStore(),
  }
  const performance = {
    durationMs: 100,
    finish: vi.fn<ActorPerformance['finish']>(),
    id: 'test',
    render: vi.fn<ActorPerformance['render']>(),
  }
  /** 演出が終わった時の処理 */
  const onEnd = vi.fn<() => void>()
  const { registerElement } = stores.actorElementsStore.getState()

  registerElement(ACTOR_ID, 'body', document.createElement('div'))
  registerElement(ACTOR_ID, 'anchor', document.createElement('div'))
  registerElement(ACTOR_ID, 'shadow', document.createElement('div'))
  stores.clock.subscribe(({ now }) => stores.timeline.getState().advance(now))

  return {
    advance: stores.clock.getState().advance,
    getIsPerforming: () => isPerforming(stores.timeline.getState().timeline),
    /** 描いた経過時間の一覧 */
    getRendered: () =>
      performance.render.mock.calls.map(([elapsed]) => elapsed),
    onEnd,
    performance,
    play: (actorId = ACTOR_ID) =>
      playPerformance(stores, actorId, performance, onEnd),
    stores,
  }
}

describe('playPerformance', () => {
  it('時計に合わせて描き、終わったら 1 回だけ見た目を戻す', () => {
    const { advance, getIsPerforming, getRendered, performance, play } = setup()

    play()
    advance(40)
    expect(getRendered()).toEqual([0, 40])
    expect(getIsPerforming()).toBe(true)
    expect(performance.finish).not.toHaveBeenCalled()

    advance(60)
    advance(10)
    expect(getIsPerforming()).toBe(false)
    expect(performance.finish).toHaveBeenCalledTimes(1)
  })

  it('終わったら 1 回だけ onEnd を呼ぶ。DOM が無い actor でも呼ぶ', () => {
    const { advance, onEnd, performance, play } = setup()

    play('no-element')
    advance(99)
    expect(onEnd).not.toHaveBeenCalled()

    advance(1)
    advance(10)
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(performance.finish).not.toHaveBeenCalled()
  })

  it('同じ演出を重ねない', () => {
    const { advance, getIsPerforming, getRendered, play } = setup()

    play()
    play()
    expect(getRendered()).toEqual([0])

    advance(100)
    play()
    expect(getIsPerforming()).toBe(false)
  })

  it('同じ actor の企図が進行中なら、終わってから始める', () => {
    const { advance, getRendered, play, stores } = setup()

    stores.timeline.getState().add(
      {
        actorId: ACTOR_ID,
        id: 'move',
        phases: [{ duration: 50, phase: 'execution' }],
      },
      0,
    )
    play()
    advance(40)
    expect(getRendered()).toEqual([])

    advance(20)
    expect(getRendered()).toEqual([10])
  })
})
