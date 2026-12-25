import { act, fireEvent, renderHook } from '@testing-library/react'
import { createRef } from 'react'

import { useChoicePanel } from './index.hooks'
import { ChoicePanelHandle } from './index.types'

/** 選択肢ありのパネル（開いた状態で始まる）の開閉と、公開する命令を描画する */
const renderChoicePanel = () => {
  /** パネルの imperative API */
  const handleRef = createRef<ChoicePanelHandle>()
  /** 選択肢。再レンダリングで変わらないよう固定する */
  const choices = [{ id: 'execute', label: '実行', onSelect: () => {} }]
  const { result } = renderHook(() => useChoicePanel({ choices }, handleRef))

  return { handleRef, result }
}

describe('ChoicePanelHandle.toggle', () => {
  it('操作の途中でブラウザが閉じた場合、開き直さない。次の操作で開く', () => {
    const { handleRef, result } = renderChoicePanel()

    fireEvent.pointerDown(document.body)
    // popover="auto" の外側のクリックで、click より先に閉じる
    act(() => result.current.close())
    act(() => handleRef.current?.toggle())
    expect(result.current.open).toBe(false)

    fireEvent.pointerDown(document.body)
    act(() => handleRef.current?.toggle())
    expect(result.current.open).toBe(true)
  })

  it('ポインターで閉じた後、キー操作で開ける', () => {
    const { handleRef, result } = renderChoicePanel()

    fireEvent.pointerDown(document.body)
    act(() => handleRef.current?.toggle())
    expect(result.current.open).toBe(false)

    fireEvent.keyDown(document.body, { key: 'Enter' })
    act(() => handleRef.current?.toggle())
    expect(result.current.open).toBe(true)
  })

  it('ピン留め中は閉じて、ピン留めも外す', () => {
    const { handleRef, result } = renderChoicePanel()

    act(() => result.current.handlePinClick())
    fireEvent.pointerDown(document.body)
    act(() => handleRef.current?.toggle())

    expect(result.current.open).toBe(false)
    expect(result.current.pinned).toBe(false)
  })
})
