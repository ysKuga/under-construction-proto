import { describe, expect, it } from 'vitest'

import { computeFitScale } from '../_lib/camera-fit'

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
