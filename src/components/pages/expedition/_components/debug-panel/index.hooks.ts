import { useCallback, useRef } from 'react'

import { useReset } from '../../_contexts/reset'
import { useStageSeed } from '../../_contexts/stage-seed'
import { useDisplaySettingsStore } from '../../_stores/display-settings'
import { useFogStore, useFogStoreApi } from '../../_stores/fog'

import { useEffectCloseOnEscape } from './_hooks/use-effect-close-on-escape'
import { UseDebugPanelReturn } from './index.types'

/** 「再生成」で選ぶ seed の上限（入力欄で扱いやすい桁数に収める） */
const RANDOM_SEED_LIMIT = 1_000_000

/** デバッグ要素の表示値・操作を各 store から集める */
export const useDebugPanel = (): UseDebugPanelReturn => {
  const displayMode = useDisplaySettingsStore((state) => state.displayMode)
  const setDisplayMode = useDisplaySettingsStore(
    (state) => state.setDisplayMode,
  )
  const enableWalking = useDisplaySettingsStore((state) => state.enableWalking)
  const setEnableWalking = useDisplaySettingsStore(
    (state) => state.setEnableWalking,
  )
  const setShowVisited = useFogStore((state) => state.setShowVisited)
  const setFogMode = useFogStore((state) => state.setMode)
  const fogStoreApi = useFogStoreApi()
  const reset = useReset()
  const { seed, setSeed } = useStageSeed()
  const seedInputRef = useRef<HTMLInputElement>(null)
  /** ポップオーバーの要素（Esc で閉じる層の積み・外しに使う） */
  const popoverRef = useRef<HTMLDivElement>(null)
  /** ピン留めの checkbox（ピン留め中は Esc で閉じない） */
  const pinInputRef = useRef<HTMLInputElement>(null)

  // 開いている間、Esc で閉じる（ピン留め中を除く）
  useEffectCloseOnEscape(popoverRef, pinInputRef)

  /** 入力欄の seed で盤面を生成する（数値でなければ何もしない） */
  const handleGenerateClick = useCallback(() => {
    /** 入力された seed */
    const inputSeed = seedInputRef.current?.valueAsNumber
    /** 入力値が整数の seed か */
    const isValidSeed = inputSeed !== undefined && Number.isInteger(inputSeed)

    // 数値でない（未入力等）: 何もしない
    if (!isValidSeed) {
      return
    }

    setSeed(inputSeed)
  }, [setSeed])

  /** 新しい seed をランダムに選んで盤面を生成する */
  const handleRegenerateClick = useCallback(() => {
    setSeed(Math.floor(Math.random() * RANDOM_SEED_LIMIT))
  }, [setSeed])

  return {
    displayMode,
    enableWalking,
    fogModeDefault: fogStoreApi.getState().mode,
    handleGenerateClick,
    handleRegenerateClick,
    handleReset: reset,
    pinInputRef,
    popoverRef,
    seed,
    seedInputRef,
    setDisplayMode,
    setEnableWalking,
    setFogMode,
    setShowVisited,
  }
}
