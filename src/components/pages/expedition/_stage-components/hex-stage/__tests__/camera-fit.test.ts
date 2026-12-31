import { describe, expect, it } from 'vitest'

import { approachPan, clampPan, computeFitScale } from '../_lib/camera-fit'

describe('computeFitScale', () => {
  const viewport = { height: 360, width: 480 }

  it.each([
    ['等倍で収まる場合は拡大しない', { height: 200, width: 320 }, 1],
    ['幅があふれる場合は幅に合わせる', { height: 360, width: 960 }, 0.5],
    ['高さがあふれる場合は高さに合わせる', { height: 720, width: 480 }, 0.5],
    [
      '両方あふれる場合は小さい方に合わせる',
      { height: 1440, width: 960 },
      0.25,
    ],
    ['大きさがない場合は等倍', { height: 0, width: 0 }, 1],
  ])('%s', (_, content, expected) => {
    expect(computeFitScale(viewport, content)).toBe(expected)
  })
})

describe('clampPan', () => {
  /** 床の画面上の矩形 */
  const floor = { bottom: 200, left: 0, right: 300, top: 0 }
  /** 中心が (100, 50) の bot */
  const bot = { bottom: 70, left: 80, right: 120, top: 30 }

  it.each([
    ['盤面の内側ならそのまま', { x: 50, y: 60 }, { x: 50, y: 60 }],
    ['右下の端で止める', { x: 999, y: 999 }, { x: 200, y: 150 }],
    ['左上の端で止める', { x: -999, y: -999 }, { x: -100, y: -50 }],
  ])('%s', (_, pan, expected) => {
    expect(clampPan(pan, bot, floor)).toEqual(expected)
  })

  it('bot の中心が床より上でも、ずらさない位置を保つ', () => {
    /** 中心が (100, -10) の bot */
    const botAboveFloor = { bottom: 10, left: 80, right: 120, top: -30 }

    expect(clampPan({ x: 0, y: 0 }, botAboveFloor, floor)).toEqual({
      x: 0,
      y: 0,
    })
  })
})

describe('approachPan', () => {
  /** 目標のずれ */
  const target = { x: 100, y: 0 }

  it('途中では目標へ近づき、行き過ぎない', () => {
    const { x } = approachPan({ x: 0, y: 0 }, target, 16)

    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThan(100)
  })

  it('十分な時間が経つと目標に揃う', () => {
    expect(approachPan({ x: 0, y: 0 }, target, 1000)).toEqual(target)
  })
})
