import { useCallback, useEffect, useRef } from 'react'

import { HexCell } from '../_lib/hex'

type UseFollowPathReturn = {
  /**
   * `path` に沿った自動移動を開始する(実行中なら中断して置き換える)
   *
   * - `path` は現在地セルを含まない、隣接セルの連なり(`findHexPath` の戻り値と同形)
   */
  followPath: (path: HexCell[]) => void
  /**
   * 1 マスの移動の終了を伝え、自動移動中なら次のマスへ進める
   *
   * - 自動移動中(最終セルへの移動を含む)なら `true` を返す。呼び出し側は
   *   `true` の間は自身の停止処理を行わない
   * - 最終セルへの移動の終了時に `onEnd()` を呼ぶ
   */
  notifyMoveEnd: () => boolean
}

/**
 * 経路に沿った自動移動(1 マスずつの連続移動)を管理する
 *
 * - 1 マスの移動の終了(`notifyMoveEnd`)ごとに、次のマスへ `tryMove` を呼ぶ
 * - `tryMove` が `false`(EN 切れ等で進入不可)を返したらその場で停止し、
 *   `onEnd(進入できなかったセル)` を呼ぶ
 *
 * @param tryMove 隣接セルへの移動を試みる(`useHexMove` の `tryMove`)
 * @param onEnd 自動移動の終了時。途中停止なら進入できなかったセルを渡す
 */
export const useFollowPath = (
  tryMove: (cell: HexCell) => boolean,
  onEnd: (blockedCell?: HexCell) => void,
): UseFollowPathReturn => {
  /** 未移動の残り経路 */
  const remainingRef = useRef<HexCell[]>([])
  /** 自動移動中か(最終セルへの移動の終了待ちを含む) */
  const isFollowingRef = useRef(false)
  /** 最新の tryMove を読むための ref */
  const tryMoveRef = useRef(tryMove)
  /** 最新の onEnd を読むための ref */
  const onEndRef = useRef(onEnd)

  useEffect(() => {
    // 毎レンダー最新の tryMove/onEnd を ref へ反映する
    // (react-hooks/refs: render 中の書込み禁止)
    tryMoveRef.current = tryMove
    onEndRef.current = onEnd
  })

  /** 次のマスへ進む。残りがなければ、または進入不可なら終了する */
  const step = useCallback(() => {
    const next = remainingRef.current.shift()

    // 残りなし: 最終セルへの移動が終わった
    if (!next) {
      isFollowingRef.current = false
      onEndRef.current()

      return
    }

    /** 次のマスへ進入できたか */
    const moved = tryMoveRef.current(next)

    // 進入不可: その場で停止する
    if (!moved) {
      remainingRef.current = []
      isFollowingRef.current = false
      onEndRef.current(next)
    }
  }, [])

  const followPath = useCallback(
    (path: HexCell[]) => {
      remainingRef.current = [...path]
      isFollowingRef.current = true
      step()
    },
    [step],
  )

  const notifyMoveEnd = useCallback(() => {
    if (!isFollowingRef.current) return false

    step()

    return true
  }, [step])

  return { followPath, notifyMoveEnd }
}
