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
  /** 横に並ぶ 2 マスと、右のマスの下の 1 マス（L 字） */
  const cells = [
    { bottom: 100, left: 0, right: 100, top: 0 },
    { bottom: 100, left: 100, right: 200, top: 0 },
    { bottom: 200, left: 100, right: 200, top: 100 },
  ]
  /** 中心が (50, 50) の bot */
  const bot = { bottom: 70, left: 30, right: 70, top: 30 }

  it.each([
    ['表示中のマスの内側ならそのまま', { x: 100, y: 100 }, { x: 100, y: 100 }],
    ['右下の端で止める', { x: 999, y: 999 }, { x: 150, y: 150 }],
    ['左上の端で止める', { x: -999, y: -999 }, { x: -50, y: -50 }],
    ['表示中でないマスからは最寄りへ戻す', { x: 0, y: 70 }, { x: 0, y: 50 }],
  ])('%s', (_, pan, expected) => {
    expect(clampPan(pan, bot, cells)).toEqual(expected)
  })

  it('bot の中心がマスより上の時、上へずらしても下へ動かさない', () => {
    /** 中心が (50, -10) の bot */
    const botAboveCells = { bottom: 10, left: 30, right: 70, top: -30 }

    expect(clampPan({ x: 0, y: -90 }, botAboveCells, cells)).toEqual({
      x: 0,
      y: 0,
    })
  })
})

describe('approachPan', () => {
  /** 目標のずれ */
  const target = { x: 100, y: 0 }

  it('ゆっくり動き出し、行き過ぎずに約 0.5 秒で目標に揃って止まる', () => {
    /** 視点の動き（1 コマごとに更新） */
    let motion = { pan: { x: 0, y: 0 }, velocity: { x: 0, y: 0 } }
    /** 16ms ごとの位置 */
    const positions = Array.from({ length: 50 }, () => {
      motion = approachPan(motion, target, 16)

      return motion.pan.x
    })

    // 最初の 1 コマより、次の 1 コマの方が大きく動く
    expect(positions[1] - positions[0]).toBeGreaterThan(positions[0])
    expect(positions[30]).toBeGreaterThan(95)
    expect(Math.max(...positions)).toBe(100)
    expect(motion).toEqual({ pan: target, velocity: { x: 0, y: 0 } })
  })
})
