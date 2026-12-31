import { RefObject, useEffect } from 'react'

import { PLAYER_ACTOR_ID } from '../constants'

import {
  approachPan,
  CameraSettings,
  clampPan,
  computeFitScale,
  Offset,
  PanMotion,
} from '../_lib/camera-fit'
import { useActorElementsStoreApi } from '../_stores/actor-elements'

/** 視点をずらさない時のずれ */
const NO_PAN: Offset = { x: 0, y: 0 }

/**
 * 表示中のマスの画面上の矩形を測る
 *
 * - 呼び出し元が `registerCellVisibilityNode` で隠したマス（`visibility: hidden`）を除く
 * - shortcut: 視点をずらしている間、毎フレーム全マスを測る。盤面を大きく広げる時に見直す
 *
 * @param geoLayer マスを並べる要素（`GeoLayer`）
 */
const measureVisibleCells = (geoLayer: Element | null): DOMRect[] =>
  Array.from(geoLayer?.children ?? [])
    .filter((cell) => (cell as HTMLElement).style.visibility !== 'hidden')
    .map((cell) => cell.getBoundingClientRect())

/**
 * 表示領域の中心へ player bot（または盤面全体）を合わせるよう、scene を毎フレーム平行移動・拡縮する（カメラの追従）
 *
 * - 映す対象の `getBoundingClientRect` を実測し、表示領域の中心との差を
 *   scene の `transform` へ直書きする。セル間移動(CSS transition)・床の tilt 変更のどちらにも実測で追従する
 * - bot を映す時（視点をずらしていない時）は盤面の端でも止めず、常に bot を中心へ置く（吹き出しを表示領域の外へ出さないため）
 * - 視点をずらす時（`pan`）は、視点を表示中のマスの中に留め、滑らかに動かす。\
 *   表示中のマスが減って外れた時は、最寄りの表示中のマスへ動かす。\
 *   OS の「動きを減らす」設定では即時に動かす
 * - 盤面全体を映す時は、視点をずらさない。収まる縮尺を床の実測から求める。奥のマスの bot の頭が切れないよう、床の上へ bot の半分の余白を足す
 * - 拡縮は perspective を持つ scene ごと掛けるため、遠近の見え方は変わらない
 * - 差が 0.5px 未満・縮尺の差が 0.001 未満なら書込みをスキップする
 *
 * @param viewportRef 表示領域の要素の ref
 * @param sceneRef 平行移動・拡縮させる scene の要素の ref
 * @param floorRef 床の要素の ref
 * @param cameraSettingsRef カメラの設定の ref
 * @param botSize bot の一辺 px（等倍）
 */
export const useEffectFollowCamera = (
  viewportRef: RefObject<HTMLDivElement | null>,
  sceneRef: RefObject<HTMLDivElement | null>,
  floorRef: RefObject<HTMLDivElement | null>,
  cameraSettingsRef: RefObject<CameraSettings>,
  botSize: number,
) => {
  const actorElementsStoreApi = useActorElementsStoreApi()

  useEffect(() => {
    // rAF ループで映す対象の位置を実測し、scene の transform へ反映する
    /** scene へ適用中の平行移動量 X (px) */
    let offsetX = 0
    /** scene へ適用中の平行移動量 Y (px) */
    let offsetY = 0
    /** scene へ適用中の縮尺 */
    let appliedScale = 1
    /** 適用中の視点の動き */
    let panMotion: PanMotion = { pan: NO_PAN, velocity: NO_PAN }
    /** 前のフレームの時刻 (ms) */
    let lastTime = performance.now()
    /** OS の「動きを減らす」設定 */
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    /** rAF の ID */
    let handle = 0

    const tick = (time: number) => {
      /** 前のフレームからの経過時間 (ms) */
      const elapsedMs = Math.max(0, time - lastTime)
      lastTime = time

      const viewport = viewportRef.current
      const scene = sceneRef.current
      const floor = floorRef.current
      /** player bot の位置を測るアンカー */
      const anchor =
        actorElementsStoreApi.getState().elements[PLAYER_ACTOR_ID]?.anchor

      if (viewport && scene && floor && anchor) {
        const { fitsFloor, scale } = cameraSettingsRef.current
        const viewportRect = viewport.getBoundingClientRect()
        /** 床の上に足す、bot の頭の余白（等倍、px） */
        const headroom = botSize / 2

        /** 適用中の平行移動量・縮尺を scene の transform へ書き込む */
        const writeTransform = () => {
          scene.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${appliedScale})`
        }

        /** 盤面全体が収まる縮尺を、床の実測から求める */
        const measureFitScale = () => {
          const floorRect = floor.getBoundingClientRect()

          return computeFitScale(viewportRect, {
            height: floorRect.height / appliedScale + headroom,
            width: floorRect.width / appliedScale,
          })
        }

        /** 適用する縮尺 */
        const nextScale = fitsFloor ? measureFitScale() : scale

        /** 縮尺の差が、書込みのしきい値以上か */
        const isScaleChanged = Math.abs(nextScale - appliedScale) >= 0.001

        // 縮尺が変わった: 中心を測る前に反映する（後から反映すると 1 フレームずれて見えるため）
        if (isScaleChanged) {
          appliedScale = nextScale
          writeTransform()
        }

        /** 映す対象（盤面全体なら床、それ以外は bot）の画面上の矩形 */
        const targetRect = (fitsFloor ? floor : anchor).getBoundingClientRect()

        const { pan } = cameraSettingsRef.current
        /** 視点をずらすか（盤面全体を映す間はずらさない） */
        const isPanning = !fitsFloor && (pan.x !== 0 || pan.y !== 0)

        // 目標を表示中のマスの中に留める（外れた分を溜めないよう、設定へ書き戻す）。ずらさない時はマスを測らない
        cameraSettingsRef.current.pan = isPanning
          ? clampPan(
              pan,
              targetRect,
              measureVisibleCells(floor.firstElementChild),
            )
          : NO_PAN
        panMotion = reducedMotion.matches
          ? { pan: cameraSettingsRef.current.pan, velocity: NO_PAN }
          : approachPan(panMotion, cameraSettingsRef.current.pan, elapsedMs)

        /** 映す対象の上へ足す余白 (px) */
        const topSpace = fitsFloor ? headroom * appliedScale : 0
        /** 映す位置（対象の中心 + 視点のずれ）から表示領域の中心までの差 X (px) */
        const dx =
          viewportRect.left +
          viewportRect.width / 2 -
          (targetRect.left + targetRect.width / 2 + panMotion.pan.x)
        /** 映す位置（対象の中心 + 視点のずれ）から表示領域の中心までの差 Y (px) */
        const dy =
          viewportRect.top +
          viewportRect.height / 2 -
          (targetRect.top +
            (targetRect.height - topSpace) / 2 +
            panMotion.pan.y)

        /** 表示領域の中心と映す位置の差が、書込みのしきい値以上か */
        const isOffCenter = Math.abs(dx) >= 0.5 || Math.abs(dy) >= 0.5

        // 中心からずれている: scene の transform を更新する
        if (isOffCenter) {
          offsetX += dx
          offsetY += dy
          writeTransform()
        }
      }

      handle = requestAnimationFrame(tick)
    }

    handle = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(handle)
  }, [
    actorElementsStoreApi,
    botSize,
    cameraSettingsRef,
    floorRef,
    sceneRef,
    viewportRef,
  ])
}
