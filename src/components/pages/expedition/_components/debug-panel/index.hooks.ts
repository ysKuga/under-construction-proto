import { useCallback, useRef } from 'react'

import { useReset } from '../../_contexts/reset'
import { useStageSeed } from '../../_contexts/stage-seed'
import { useDisplaySettingsStore } from '../../_stores/display-settings'
import { useFogStore, useFogStoreApi } from '../../_stores/fog'

import { UseDebugPanelReturn } from './index.types'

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
  const { regenerate, seed, setSeed } = useStageSeed()
  const seedInputRef = useRef<HTMLInputElement>(null)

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

  return {
    displayMode,
    enableWalking,
    fogModeDefault: fogStoreApi.getState().mode,
    handleGenerateClick,
    handleRegenerateClick: regenerate,
    handleReset: reset,
    seed,
    seedInputRef,
    setDisplayMode,
    setEnableWalking,
    setFogMode,
    setShowVisited,
  }
}
