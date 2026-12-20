import { useRef, useState } from 'react'
import { useStore } from 'zustand'

import { useEffectRunGameClock } from '../../_hooks/use-effect-run-game-clock'
import { createGameClockStore } from '../../_lib/game-clock'

import { useEffectWriteGameTime } from './_hooks/use-effect-write-game-time'
import { UseGameClockPreviewReturn } from './index.types'

/**
 * 時計を生成して動かし、表示・操作に使う値を返す
 */
export const useGameClockPreview = (): UseGameClockPreviewReturn => {
  /** 確認用の時計（mount の間は同じものを使う） */
  const [gameClockStore] = useState(createGameClockStore)
  /** 時刻の表示先 */
  const timeRef = useRef<HTMLOutputElement>(null)
  /** 現在の進行速度（時刻は購読しない。毎フレームの再レンダリングを避ける） */
  const timeScale = useStore(gameClockStore, (state) => state.timeScale)
  const { reset, setTimeScale } = gameClockStore.getState()

  useEffectRunGameClock(gameClockStore)
  useEffectWriteGameTime(gameClockStore, timeRef)

  return { reset, setTimeScale, timeRef, timeScale }
}
