import {
  createVar,
  keyframes,
  style,
  styleVariants,
} from '@vanilla-extract/css'

/** 消える動きの時間（ms） */
const EXIT_MS = 200

/** 光の筋の濃さ（不透明度）。配色ごとに `tones` で決める */
const flowAlpha = createVar()

/** 光の筋が右から左へ通り過ぎるアニメーション */
const flow = keyframes({
  from: { translate: '100%' },
  to: { translate: '-100%' },
})

/**
 * 帯の本体
 *
 * - `::after`: 背景の上を流れる光の筋（吹き出し `BotBubble` と同様の効果）
 *   - `translate` だけを動かす（再描画を避けるため）
 * - 動きを減らす設定（`prefers-reduced-motion`）でも動かす
 * - 隠す時: その場で薄くする
 * - 消えた後: `visibility` で、クリック・フォーカスも受けなくする
 */
export const band = style({
  '::after': {
    animation: `${flow} 2.4s linear infinite`,
    background: `linear-gradient(120deg, transparent 46%, rgba(255, 255, 255, ${flowAlpha}) 50%, transparent 54%)`,
    content: '',
    inset: 0,
    position: 'absolute',
    zIndex: -1,
  },
  isolation: 'isolate',
  overflow: 'hidden',
  position: 'relative',
  selectors: {
    '&[data-visible="false"]': { opacity: 0, visibility: 'hidden' },
  },
  transition: ['opacity', 'visibility']
    .map((property) => `${property} ${EXIT_MS}ms ease-out`)
    .join(', '),
})

/**
 * 状況ごとの配色
 *
 * - 光の筋の濃さ: 白文字の帯は文字が薄れないよう弱く、明るい帯は筋が見えるよう強くする
 */
export const tones = styleVariants({
  /** 対応が要る（EN 切れ等） */
  alert: {
    backgroundImage: 'linear-gradient(90deg, #991b1b, #dc2626, #991b1b)',
    color: '#fff',
    vars: { [flowAlpha]: '0.3' },
  },
  /** ゴール */
  goal: {
    backgroundImage: 'linear-gradient(90deg, #f59e0b, #fde68a, #f59e0b)',
    color: '#422006',
    vars: { [flowAlpha]: '0.8' },
  },
  /** 現在の目的 */
  objective: {
    backgroundImage: 'linear-gradient(90deg, #1e3a8a, #0369a1, #1e3a8a)',
    color: '#fff',
    vars: { [flowAlpha]: '0.3' },
  },
})
