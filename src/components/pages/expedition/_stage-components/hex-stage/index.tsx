'use client'

import {
  ComponentProps,
  CSSProperties,
  PropsWithChildren,
  ReactNode,
  Ref,
  useCallback,
  useImperativeHandle,
  useRef,
} from 'react'

import { useActorsStore } from '@/components/pages/expedition/_stores/actors'

import { useCameraControl } from './_hooks/use-camera-control'
import { useEffectFollowCamera } from './_hooks/use-effect-follow-camera'
import { usePerspectiveControl } from './_hooks/use-perspective-control'
import { MOTION_DEFAULTS, PLAYER_ACTOR_ID } from './constants'

import { ActorOverlayLayer } from './_components/actor-overlay-layer'
import { ActorsLayer } from './_components/actors-layer'
import { GeoLayer } from './_components/geo-layer'
import { Offset } from './_lib/camera-fit'
import { HexCell } from './_lib/hex'

/** `HexStage` が呼び出し元へ公開する imperative API */
export type HexStageHandle = {
  /**
   * 視点を、表示領域の大きさに対する割合（横は幅、縦は高さ）だけずらす
   *
   * - 呼ぶたびに積み重なる。表示中のマスの端で止まる
   *   - 表示中のマスが減って視点が外れた時は、最寄りの表示中のマスへ動く
   * - ずれは bot の中心から測るため、bot が動くと視点も共に動く
   * - `setFitsFloor(true)` にするとずれは消え、その間は動かない
   * - 再レンダリングを起こさない（`useCameraControl`）
   */
  panCamera: (ratio: Offset) => void
  /** `panCamera` でずらした視点を bot の中心へ戻す */
  resetCameraPan: () => void
  /**
   * bot を中心に映す時の縮尺（1: 等倍）を設定する
   *
   * - 再レンダリングを起こさない（`useCameraControl`）
   * - `CAMERA_SCALE` の範囲にクランプする
   */
  setCameraScale: (scale: number) => void
  /**
   * 盤面全体を表示領域に収めるかを切り替える
   *
   * - `true` の間、縮尺は自動で決まる（等倍より拡大しない）。`setCameraScale` の値は `false` へ戻した時に効く
   */
  setFitsFloor: (fitsFloor: boolean) => void
  /**
   * 床の傾き(rotateX, deg)を設定する
   *
   * - 再レンダリングを起こさず style を直接書き換える（`usePerspectiveControl`）
   * - 0〜85 にクランプする
   */
  setTilt: (deg: number) => void
  /**
   * 表示領域の上を、bot の幅だけ開けるかを切り替える
   *
   * - `true` の間、bot が表示領域の上端で切れない（画面の上からの登場等の演出向け）
   * - 再レンダリングを起こさず style を直接書き換える
   */
  setTopOpen: (isTopOpen: boolean) => void
  /**
   * player を移動アニメーションなしで `cell` へ移す
   *
   * - 通過マスの到達(`HexStage-cell-reach`)は発行せず、`cell` の到達のみ発行する
   * - 移動の通知(`HexStage-move-start`/`HexStage-move-stop`)は行わない
   * - 向きは actor が `pickInitialFacingTarget` で選んだ隣接マスへ向ける
   * - 停止中の呼出を前提とする（移動中の歩行は止めない）
   */
  warp: (cell: HexCell) => void
}

type HexStageProps = PropsWithChildren<{
  /**
   * 床の直下へ置く要素（省略可）
   *
   * - 床と同じ幅で置く（expedition のセル情報パネル等）
   */
  belowFloor?: ReactNode
  /** 歩行中の体の上下(body-bobbing)の最大持ち上げ量(world)（省略時は `MOTION_DEFAULTS.bodyBobHeight`） */
  bodyBobHeight?: number
  /** actor (box-bot-01) の一辺 px。マスサイズとは独立 */
  botSize: number
  /** 列数 */
  cols: number
  /**
   * 移動中に walking action(歩行モーション)を再生するか(省略時は `false`)
   *
   * - 歩くのは、actors store の今のアクションが `move` の間のみ
   * - 1 マスごとの隣接クリック移動(150ms transition)だと on → off が一瞬で
   *   切り替わり不自然に見えるため、既定は無効。tick 駆動で複数マスを連続実行する
   *   方式（find-path proto-01 の `useFindPathTick` 等）の方が相性がよい
   */
  enableWalking?: boolean
  /** 六角形の外接円半径 (px) */
  hexSize: number
  /**
   * rotateX の初期角度 (deg)（省略時は 0）
   *
   * - 以降の変更は `HexStageHandle.setTilt` で行う
   */
  initialTiltDeg?: number
  /**
   * セルのクリックを受けるか（省略時は `true`）
   *
   * - `false` にすると `GeoLayer` は非対話になる。クリックを外側のレイヤー
   *   （expedition の `WaypointSelectLayer` 等）へ委ねるとき使う
   */
  interactive?: boolean
  /** walking の脚振り角の振幅(rad)（省略時は `MOTION_DEFAULTS.legSwingAngle`） */
  legSwingAngle?: number
  /**
   * walking の脚振り周期(`cycleSec`)の上限(秒)（省略時は `MOTION_DEFAULTS.maxWalkCycleSec`）
   *
   * - 歩幅(`swingAngle`)は変えず、周期の伸びだけをここで頭打ちにする
   */
  maxWalkCycleSec?: number
  /** セル間移動アニメーションの所要時間(ms)（省略時は `MOTION_DEFAULTS.moveDurationMs`） */
  moveDurationMs?: number
  /** perspective 視点距離 (px)。小さいほど遠近が強い（省略時は 800） */
  perspectivePx?: number
  /** imperative API(`HexStageHandle`)の受け取り先（省略可） */
  ref?: Ref<HexStageHandle>
  /**
   * `GeoLayer` の hex タイルの DOM を visibility registry 等へ登録する
   *
   * - 省略時は登録しない（常時表示）。渡した場合、hex タイル自体の表示/非表示が
   *   呼び出し元の可視判定に従って切り替わる（expedition で使用）
   */
  registerCellVisibilityNode?: ComponentProps<
    typeof GeoLayer
  >['registerVisibilityNode']
  /** 行数 */
  rows: number
  /**
   * 画面の移動・歩行の時間の進む速さ（1: 等倍、0: 停止。省略時は 1）
   *
   * - 移動の途中で変えても、その位置・姿勢から新しい速さで続く
   * - 床の傾きの変化には効かない
   */
  timeScale?: number
}>

/**
 * 上を開けた時の、表示領域の切り抜き
 *
 * - 表示領域の矩形へ、中央（カメラが映す bot の位置）から上へ伸びる bot 幅の帯を足した形
 *
 * @param botSize bot の一辺 px
 */
const createTopOpenClipPath = (botSize: number) => {
  /** 帯の左端 */
  const left = `calc(50% - ${botSize / 2}px)`
  /** 帯の右端 */
  const right = `calc(50% + ${botSize / 2}px)`

  return `polygon(0 0, ${left} 0, ${left} -100vh, ${right} -100vh, ${right} 0, 100% 0, 100% 100%, 0 100%)`
}

/**
 * 舞台 (stage) — hex グリッド試作版
 *
 * - CSS Grid を使わず、矩形(col, row)を axial 座標へ変換した flat-top 六角形を
 *   absolute 配置する（issue #162）
 * - 遠近表現（perspective + rotateX の台形床）は stage-05/06 と同一。傾きは
 *   `usePerspectiveControl`（stage-05 からコピー）が `--floor-tilt` を ref 直書き
 * - scene は表示領域で包む（issue #393）。表示領域の大きさは中身で変わらず、幅は画面幅基準・縦横比 4:3。
 *   はみ出しは切る。`useEffectFollowCamera` が player bot（`setFitsFloor` 中は盤面全体）を
 *   表示領域の中心へ合わせる（カメラの追従）。縮尺は `ref`（`HexStageHandle.setCameraScale`）、視点は `panCamera` で変える。
 *   吹き出し(`ActorOverlayLayer`)は表示領域の外に置く。bot へ追従するため、カメラと共に動く
 * - actor(player・mob 共通)の位置は外側の `ActorsStoreProvider`（zustand store）が
 *   `actorId` ごとに保持する。移動の判定・位置の更新は呼び出し側が行い
 *   （外部から `moveActor` を直接呼ぶ）、`HexStage` は store の位置を描く。
 *   `HexStage` 自身が位置を更新するのは `warp`（player のみ）だけ。mob(player 以外の actor)は `ActorsLayer` が
 *   store を直接 selector 購読して描画するため props 経由では受け取らない(issue #215)。
 *   spawn/despawn は呼び出し元が `useActorsStoreApi` 経由で store を直接操作する
 * - `interactive`（既定 `true`）を `false` にすると `GeoLayer` は非対話になる。
 *   クリックを外側のレイヤー（expedition の `WaypointSelectLayer` 等）へ委ねる
 * - 向き・歩行は、位置・今のアクションに合わせて actor 自身が行う（`ActorsLayer` の各 `Actor`）。`HexStage` は
 *   `face`/`walking` 等の action を dispatch しない。
 *   `enableWalking`(既定 `false`)は `ActorsLayer` へ渡す
 * - `registerCellVisibilityNode` を渡すと hex タイルの表示/非表示を呼び出し元
 *   （visibility registry）に委ねられる（expedition で使用）
 * - セルのクリックは分類（現在セル・移動可・不可）せず `HexStage-cell-click` で発行するのみ。
 *   移動は呼び出し側が分類・判定する。単体で隣接クリック移動
 *   させる場合は `MoveOnAdjacentCellClick` を置く。`cursor: pointer` は
 *   現在セルを含む全セルへ `GeoLayer` が付ける
 * - `ref`（`HexStageHandle.warp`）で移動アニメーションなしに任意セルへ移せる
 *   （store の `moveActor` に移動種別 `warp` を指定、issue #289）。`HexStage` の story と、expedition のデバッグ要素のゴールで使う
 * - actor の移動の開始・停止（`HexStage-move-start`/`HexStage-move-stop`）は、位置を更新する側が
 *   `HexStageEventProvider`（`_events`、`HexStage` の外側に置く）の EventTarget へ発行する。
 *   `HexStage` は画面の移動の完了を知らせない（マスへの到達は `HexStage-cell-reach`）
 * - `children` は floor 内・`ActorsLayer` の後に重ねる（expedition の
 *   ゴールマーカー等、overlay 用途。stage-06 と同一パターン）
 * - player bot 頭上へのオーバーレイ注入用コンテナは `ActorOverlayLayer` が
 *   floor の 3D 空間外(scene の後ろ)に用意し、actor-elements store へ
 *   登録する（props でなく store 経由、actor に紐づく実装のため）。
 *   `ActorElementsStoreProvider` は `HexStage` の外側に置く。呼び出し側は同じ store から
 *   `elements[actorId]?.container` を直接読み、`createPortal` で任意の要素（bot
 *   頭上に表示したい吹き出し等、複数可）を注入できる。`children`（floor 直下、
 *   セル座標基準の overlay）と異なり、bot の画面上の位置へ JS で追従し、
 *   floor の奥行きヒットテストでセルにクリックを奪われない点が違う（issue #137）
 * - セル間移動アニメーションの所要時間(`moveDurationMs`)・walking 周期上限
 *   (`maxWalkCycleSec`)・脚振り角の振幅(`legSwingAngle`)・体の上下量(`bodyBobHeight`)は
 *   props で受け取り `ActorsLayer` へ渡す。調整 UI は呼び出し元が持つ（expedition の `stage/_components/stage-settings`・`_components/debug-panel`）。
 *   腕振り角は 180 度(`ActorsLayer` の `Actor` 内で固定値)で調整不要とのユーザー判断のため props なし
 */
export const HexStage = (props: HexStageProps) => {
  const {
    belowFloor,
    bodyBobHeight = MOTION_DEFAULTS.bodyBobHeight,
    botSize,
    children,
    cols,
    enableWalking = false,
    hexSize,
    initialTiltDeg = 0,
    interactive = true,
    legSwingAngle = MOTION_DEFAULTS.legSwingAngle,
    maxWalkCycleSec = MOTION_DEFAULTS.maxWalkCycleSec,
    moveDurationMs = MOTION_DEFAULTS.moveDurationMs,
    perspectivePx = 800,
    ref,
    registerCellVisibilityNode,
    rows,
    timeScale = 1,
  } = props

  const moveActorTo = useActorsStore((state) => state.moveActor)

  const { floorRef, setTilt } = usePerspectiveControl()

  /** 表示領域の要素 */
  const viewportRef = useRef<HTMLDivElement>(null)
  /** カメラの追従で平行移動・拡縮させる scene の要素 */
  const sceneRef = useRef<HTMLDivElement>(null)

  const {
    cameraSettingsRef,
    panCamera,
    resetCameraPan,
    setCameraScale,
    setFitsFloor,
  } = useCameraControl(viewportRef)

  useEffectFollowCamera(
    viewportRef,
    sceneRef,
    floorRef,
    cameraSettingsRef,
    botSize,
  )

  const warp = useCallback(
    (cell: HexCell) => {
      moveActorTo(PLAYER_ACTOR_ID, cell, { kind: 'warp' })
    },
    [moveActorTo],
  )

  const setTopOpen = useCallback(
    (isTopOpen: boolean) => {
      /** 表示領域の要素 */
      const viewport = viewportRef.current

      if (!viewport) return

      viewport.style.overflowY = isTopOpen ? 'visible' : 'clip'
      viewport.style.clipPath = isTopOpen ? createTopOpenClipPath(botSize) : ''
    },
    [botSize],
  )

  useImperativeHandle(
    ref,
    () => ({
      panCamera,
      resetCameraPan,
      setCameraScale,
      setFitsFloor,
      setTilt,
      setTopOpen,
      warp,
    }),
    [
      panCamera,
      resetCameraPan,
      setCameraScale,
      setFitsFloor,
      setTilt,
      setTopOpen,
      warp,
    ],
  )

  /**
   * scene を包む表示領域のスタイル
   *
   * - 大きさは中身(盤面の広さ・傾き)で変えない
   *   - 幅: 画面幅（左右 16px を除く）、上限 480px
   *   - 高さ: 幅 × 3/4
   * - はみ出しは切る。`hidden` でなく `clip`（表示領域の外のマスへの focus 等でスクロールさせないため）
   */
  const viewportStyle: CSSProperties = {
    aspectRatio: '4 / 3',
    overflow: 'clip',
    position: 'relative',
    width: 'min(calc(100vw - 32px), 480px)',
  }

  /** 透視の視点距離を持つ外枠のスタイル（floor と同じくコンテンツ幅にフィットさせ、消失点を floor 中心付近に保つ） */
  const sceneStyle: CSSProperties = {
    display: 'inline-block',
    left: 0,
    position: 'absolute',
    top: 0,
    perspective: `${perspectivePx}px`,
    perspectiveOrigin: 'center 30%',
  }

  /** rotateX で寝かせた床本体のスタイル（傾きは --floor-tilt 経由） */
  const floorStyle = {
    '--floor-tilt': `${initialTiltDeg}deg`,
    // GeoLayer のコンテンツ幅にフィットさせ、rotateX の軸をセル群の中心下端に合わせる
    display: 'inline-block',
    transform: 'rotateX(var(--floor-tilt))',
    transformOrigin: 'center bottom',
    transformStyle: 'preserve-3d',
    transition: 'transform 150ms',
  } as CSSProperties

  return (
    <div style={{ position: 'relative' }}>
      {/* 床と belowFloor を縦に並べ、belowFloor の幅を床に合わせる */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: 'min-content',
        }}
      >
        {/* 吹き出し(ActorOverlayLayer)は表示領域の外に置くため、表示領域は scene のみ包む */}
        <div ref={viewportRef} style={viewportStyle}>
          <div ref={sceneRef} style={sceneStyle}>
            <div ref={floorRef} style={floorStyle}>
              <GeoLayer
                cols={cols}
                hexSize={hexSize}
                interactive={interactive}
                registerVisibilityNode={registerCellVisibilityNode}
                rows={rows}
              />
              <ActorsLayer
                bodyBobHeight={bodyBobHeight}
                cols={cols}
                enableWalking={enableWalking}
                hexSize={hexSize}
                legSwingAngle={legSwingAngle}
                maxWalkCycleSec={maxWalkCycleSec}
                moveDurationMs={moveDurationMs}
                rows={rows}
                size={botSize}
                timeScale={timeScale}
              />
              {children}
            </div>
          </div>
        </div>
        {belowFloor}
      </div>
      <ActorOverlayLayer />
    </div>
  )
}
