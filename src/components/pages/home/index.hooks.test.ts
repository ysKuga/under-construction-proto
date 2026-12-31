import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import {
  ACTION_DROP,
  ACTION_DROP_END,
  ACTION_JUMP,
} from '@/components/samples/figure/box-bot'

import { BOT_CLICK, OPEN_DELAY_MS } from './index.constants'
import { useHome } from './index.hooks'

const { push } = vi.hoisted(() => ({ push: vi.fn<(href: string) => void>() }))

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  push.mockClear()
})

test('2 回目までは跳ね、3 回目で間をおいて落ち、落ち終わると遷移する', () => {
  const { result } = renderHook(() => useHome())
  const { eventTarget } = result.current
  const onJump = vi.fn<() => void>()
  const onDrop = vi.fn<() => void>()
  eventTarget.addEventListener(ACTION_JUMP, onJump)
  eventTarget.addEventListener(ACTION_DROP, onDrop)
  const send = (type: string) =>
    act(() => {
      eventTarget.dispatchEvent(new Event(type))
    })

  send(BOT_CLICK)
  send(BOT_CLICK)
  expect(result.current.ringCount).toBe(2)
  expect(onJump).toHaveBeenCalledTimes(2)

  send(BOT_CLICK)
  // 落ちるのを待つ間のクリックは数えない
  send(BOT_CLICK)
  expect(result.current.ringCount).toBe(3)
  expect(onJump).toHaveBeenCalledTimes(2)
  expect(result.current.isOpen).toBe(false)

  act(() => {
    vi.advanceTimersByTime(OPEN_DELAY_MS)
  })
  expect(result.current.isOpen).toBe(true)
  expect(onDrop).toHaveBeenCalledTimes(1)
  expect(push).not.toHaveBeenCalled()

  send(ACTION_DROP_END)
  expect(push).toHaveBeenCalledWith('/expedition')
})
