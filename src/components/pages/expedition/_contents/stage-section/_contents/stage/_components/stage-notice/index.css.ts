import { keyframes, style, styleVariants } from '@vanilla-extract/css'

/** 消える動きの時間（ms） */
const EXIT_MS = 200

/** 動きを減らす設定の端末 */
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/** 背景を 1 周期ぶん右へ流すアニメーション */
const flow = keyframes({
  from: { translate: '-50%' },
  to: { translate: '0' },
})

/**
 * 帯の本体
 *
 * - 背景は疑似要素に描き、`translate` で流す（再描画を避けるため）
 * - 消えた後は `visibility` で、クリック・フォーカスも受けなくする
 */
export const band = style({
  '::before': {
    animation: `${flow} 4s linear infinite`,
    backgroundSize: '50% 100%',
    content: '',
    inset: '0 auto 0 0',
    position: 'absolute',
    width: '200%',
    zIndex: -1,
  },
  '@media': {
    [REDUCED_MOTION]: {
      '::before': { animation: 'none' },
      transition: 'none',
    },
  },
  isolation: 'isolate',
  overflow: 'hidden',
  position: 'relative',
  selectors: {
    '&[data-visible="false"]': { visibility: 'hidden' },
  },
  transition: ['opacity', 'translate', 'visibility']
    .map((property) => `${property} ${EXIT_MS}ms ease-out`)
    .join(', '),
})

/** 状況ごとの配色 */
export const tones = styleVariants({
  /** 対応が要る（EN 切れ等） */
  alert: {
    '::before': {
      backgroundImage: 'linear-gradient(90deg, #991b1b, #dc2626, #991b1b)',
    },
    color: '#fff',
  },
  /** ゴール */
  goal: {
    '::before': {
      backgroundImage: 'linear-gradient(90deg, #f59e0b, #fde68a, #f59e0b)',
    },
    color: '#422006',
  },
  /** 現在の目的 */
  objective: {
    '::before': {
      backgroundImage: 'linear-gradient(90deg, #1e3a8a, #0369a1, #1e3a8a)',
    },
    color: '#fff',
  },
})

/** 消える動き */
export const exits = styleVariants({
  /** その場で薄くなる */
  fade: {
    selectors: { '&[data-visible="false"]': { opacity: 0 } },
  },
  /** 下へ滑る */
  slideDown: {
    selectors: { '&[data-visible="false"]': { translate: '0 100%' } },
  },
  /** 右へ滑る */
  slideRight: {
    selectors: { '&[data-visible="false"]': { translate: '100%' } },
  },
})
