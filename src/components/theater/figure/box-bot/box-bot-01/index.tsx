'use client'

import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import * as React from 'react'
import type { Group } from 'three'

import {
  ACTION_ARM_TOGGLE,
  ACTION_ENERGY_OUT,
  ACTION_FACE,
  ACTION_JUMP,
  ACTION_WALKING,
  ACTION_WALKING_RESET,
  armToggleAction,
  bodyBobbingAction,
  BOX_BOT_ACTIONS,
  DEFAULT_CLICK_BINDINGS,
  energyOutAction,
  faceAction,
  jumpAction,
  walkingAction,
  walkingResetAction,
} from './_actions'
import { Assembly } from './_components/assembly'
import { BoxBotModel } from './_components/box-bot-model'
import { DEFAULTS } from './_components/box-bot-model/index.constants'
import { useBoxBotActionDispatcher } from './_components/box-bot-model/use-box-bot-action-dispatcher'
import { CastShadow } from './_components/cast-shadow'
import { ContactShadow } from './_components/contact-shadow'
import { CAMERA_POSITION, ORBIT_TARGET } from './_lib/camera'
import { screenAngleToYaw, yawToScreenAngle } from './_lib/screen-facing'
import type { BoxBot3DProps, Vec3 } from './index.types'

/**
 * Assembly(設置領域)= Canvas(表示領域)のデフォルトの一辺(px)
 *
 * - 表示領域を設置領域と一致させる方針(#108)。`style.height` が数値でない場合のフォールバック
 * - bot を少しだけ囲うサイズ。余白は最小限にする
 * - lineWidth の縮小スケール算出の基準値も兼ねる
 */
const DEFAULT_HEIGHT = 234

/**
 * bot の見かけを較正した基準の組(Canvas 一辺 px / fov 度)
 *
 * - この Canvas サイズ・fov のとき bot(影なし)がちょうど収まる
 */
const REFERENCE_HEIGHT = 480
const REFERENCE_FOV = 64

/**
 * `assemblySize / tan(fov/2)` の基準値
 *
 * - 表示領域が設置領域を逸脱した率(overscan)に応じて fov を広げる計算の分母に使う
 */
const VIEW_INVARIANT =
  REFERENCE_HEIGHT / Math.tan((REFERENCE_FOV * Math.PI) / 360)

/**
 * 設置領域 = 表示領域のときの基準画角(度)
 *
 * - 設置領域が DEFAULT_HEIGHT で bot がちょうど収まる fov。overscan=1 のときこの値になる
 * - 設置領域サイズを変えても overscan=1 なら fov 一定 → bot は設置領域に比例して拡大縮小する
 */
const BASE_FOV = (Math.atan(DEFAULT_HEIGHT / VIEW_INVARIANT) * 360) / Math.PI

/**
 * r3f の Canvas 実測を transform 非依存にする resize オプション
 *
 * - 既定は `getBoundingClientRect()` 実測。祖先に `rotateX` + perspective があると
 *   縮んだ rect を測り、canvas が設置領域より小さくなる(奥ほど顕著)
 * - `offsetSize` で `offsetWidth` / `offsetHeight`(レイアウト寸法、transform 非依存)
 *   を使わせ、傾いた床の上でも canvas を設置領域と一致させる
 */
const CANVAS_RESIZE = { offsetSize: true } as const

/** Canvas の devicePixelRatio 範囲 */
const CANVAS_DPR: [number, number] = [1, 2]

/** 環境光の強度 */
const AMBIENT_LIGHT_INTENSITY = 0.85

/** 平行光源の強度 */
const DIRECTIONAL_LIGHT_INTENSITY = 0.7
/** 平行光源の位置(world)の既定値。低い角度にする程、影が長く伸びる */
const DIRECTIONAL_LIGHT_POSITION: Vec3 = [4, 6, 4]
/** 平行光源のシャドウマップ解像度 */
const DIRECTIONAL_LIGHT_SHADOW_MAP_SIZE: [number, number] = [512, 512]

/**
 * hemisphereLight の args
 *
 * - [空の色, 地面の色, 強度]
 */
const HEMISPHERE_LIGHT_ARGS: [string, string, number] = [
  '#ffffff',
  '#d8d8dc',
  0.35,
]

/** 接地面(影の受け皿)の位置(world) */
const GROUND_POSITION: Vec3 = [0, -1.42, 0]
/** 接地影の既定の不透明度 */
const SHADOW_OPACITY = 0.35

/** OrbitControls の最大ズームアウト距離 */
const ORBIT_MAX_DISTANCE = 12
/** OrbitControls の最大ズームイン距離 */
const ORBIT_MIN_DISTANCE = 3.5
/**
 * jump / face / walking / bodyBobbing / energyOut / armToggle action・そのイベント名・dispatcher の再 export
 *
 * - 外部から `eventTarget` を共有してこれらの action を購読/発火する用途(find-path
 *   proto の実行前アンロック・進行方向転換・歩行モーション・EN 切れ演出・ゴール到達時の両手上げ等)向け。
 *   `actions` prop に `[jumpAction]`/`[faceAction]`/`[walkingAction]`/`[energyOutAction]`
 *   を渡し該当 action のみ有効化できる
 * - `bodyBobbingAction` は dispatch 不要。`actions` に含めると walking に連動して体が上下する
 * - `useBoxBotActionDispatcher(eventTarget, [faceAction])` で face を外部から発火できる
 */
export {
  ACTION_ARM_TOGGLE,
  ACTION_ENERGY_OUT,
  ACTION_FACE,
  ACTION_JUMP,
  ACTION_WALKING,
  ACTION_WALKING_RESET,
  armToggleAction,
  bodyBobbingAction,
  CAMERA_POSITION,
  energyOutAction,
  faceAction,
  jumpAction,
  ORBIT_TARGET,
  screenAngleToYaw,
  useBoxBotActionDispatcher,
  walkingAction,
  walkingResetAction,
  yawToScreenAngle,
}
export type { ArmToggleOverride } from './_actions/arm-toggle'
export type { FaceOverride } from './_actions/face'

/**
 * BoxBot3D — 手描き風ボックスロボットの 3D 版(react-three-fiber)
 *
 * papercraft 表現に 2 つの手描き技法を適用:
 *   - sketch    : 箱の12辺を細分し頂点を 3D ジッター(手ブレの折れ線)。0 で直線。
 *   - outline   : 反転ハル方式のシルエット縁取り(一回り大きい裏面ソリッド)。
 * 辺は drei <Line>(fat-line)で描くため lineWidth(px)が効く。
 *
 * インタラクション(interactive=true):
 *   - 胴をクリック … ジャンプ / 頭をクリック … スピン(既定の clickBindings)
 *
 * 依存: three, @react-three/fiber, @react-three/drei
 *   npm i three @react-three/fiber @react-three/drei
 *   npm i -D @types/three
 *
 * Next.js(App Router)では先頭の "use client" が必須(付与済み)。
 */

export default function BoxBot3D({
  actionConfig,
  actions = BOX_BOT_ACTIONS,
  background = 'transparent',
  canvasHeight,
  canvasWidth,
  children,
  className,
  clickBindings,
  fov: fovProp,
  groundPosition = GROUND_POSITION,
  interactive = true,
  lightPosition = DIRECTIONAL_LIGHT_POSITION,
  onClick,
  orbit = true,
  shadowOpacity = SHADOW_OPACITY,
  shadowVariant = 'contact',
  style,
  ...cfg
}: BoxBot3DProps) {
  /** 既定 + prop 上書きをマージした要素クリック対応表(Context へ注入) */
  const resolvedClickBindings = { ...DEFAULT_CLICK_BINDINGS, ...clickBindings }
  /**
   * Assembly(設置領域)= Canvas(表示領域)の一辺(px)
   *
   * - 表示領域を設置領域と一致させる(#108)。`style.height` が数値でなければ DEFAULT_HEIGHT
   */
  const assemblySize =
    typeof style?.height === 'number' ? style.height : DEFAULT_HEIGHT
  /**
   * 表示領域(Canvas)の実ピクセル高さ
   *
   * - `canvasHeight` 省略時は設置領域と一致(`assemblySize`)。明示時はその値
   */
  const canvasHeightPx = canvasHeight ?? assemblySize
  /**
   * 表示領域が設置領域を縦へ逸脱した率(1 = 逸脱なし)
   *
   * - `canvasHeight` で表示領域だけ広げたぶんは fov を広げて余白にする(bot の見かけ不変)
   */
  const heightOverscan = canvasHeightPx / assemblySize
  /**
   * カメラ視野角(度)
   *
   * - 明示指定なければ `BASE_FOV` を overscan ぶん広げた値。overscan=1(表示領域 =\
   *   設置領域)なら `BASE_FOV` 固定 → bot は設置領域サイズに比例して拡大縮小する
   */
  const fov =
    fovProp ??
    (2 *
      Math.atan(Math.tan((BASE_FOV * Math.PI) / 360) * heightOverscan) *
      180) /
      Math.PI
  /**
   * lineWidth(screen-space px 固定)の縮小スケール
   *
   * - DEFAULT_HEIGHT より縮小した分だけ細くし、拡大時は太らせない
   * - outlineWidth は world 単位(box 自体の物理縁取り)のため対象外。Canvas 縮小に伴い\
   *   スクリーン上の見た目も自然に比例して細くなる
   */
  const lineScale = Math.min(1, assemblySize / DEFAULT_HEIGHT)
  /**
   * 表示領域(Canvas ラッパー)の ref
   *
   * - Canvas 内のアクションへ橋渡しする。jump がこの要素の `top` を書き換えて縦移動する
   */
  const displayAreaRef = React.useRef<HTMLDivElement>(null)
  /**
   * 接地影を持ち上げるグループの ref
   *
   * - fall が横倒し時に体が浮くぶん、この group の `position.y` を上げて影を体へ寄せる
   */
  const shadowLiftRef = React.useRef<Group>(null)

  return (
    <Assembly
      className={className}
      style={{ ...style, height: assemblySize, width: assemblySize }}
    >
      {/* 表示領域(Canvas)ラッパー。設置領域(Assembly)は動かさず、jump が
          この div の top を書き換えて縦移動する(#108)。transform は中央寄せ専用に固定。
          canvasWidth / canvasHeight 指定時は設置領域を横 / 縦へ逸脱して広がる(中央基準は維持)。
          canvasHeight は fov 側で見かけの大きさを補正済み */}
      <div
        ref={displayAreaRef}
        style={{
          height: canvasHeight ?? '100%',
          left: '50%',
          position: 'absolute',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: canvasWidth ?? '100%',
        }}
      >
        <Canvas
          camera={{ fov, position: CAMERA_POSITION }}
          dpr={CANVAS_DPR}
          // mousedown 中にポインタを動かすとブラウザがネイティブドラッグ操作(HTML5
          // Drag and Drop)を開始しようとし、canvas は draggable でないため
          // ポインタイベントの配送が乱れる(raycast が反応しなくなる)ことがあった。
          // draggable=false で潜在的なドラッグ対象からも明示的に外す
          draggable={false}
          gl={{ antialias: true }}
          // orbit=false 時は OrbitControls が target への lookAt を行わないため、
          // ここで明示する(orbit=true 時も無害、OrbitControls が毎フレーム上書きする)
          onCreated={(state) => state.camera.lookAt(...ORBIT_TARGET)}
          // dragstart 自体も止め、raycast への実害(ポインタイベント配送の乱れ)を防ぐ。
          // 禁止カーソル等の視覚効果は draggable=false でも残ることがあるが、\
          // 見た目のみで実害は無いため許容する
          onDragStart={(e) => e.preventDefault()}
          // 実測を offsetWidth/Height(transform 非依存)にし、傾いた床の上でも
          // canvas を設置領域と一致させる
          resize={CANVAS_RESIZE}
          // shadows={true} は内部で PCFSoftShadowMap をデフォルト設定するが、
          // three 0.185 で PCFSoftShadowMap は非推奨化され PCFShadowMap へ
          // 強制フォールバックされる(警告発生・見た目は変化なし)。
          // "percentage" 指定で PCFShadowMap を直接使い、非推奨経路を回避する
          shadows="percentage"
          style={
            {
              background,
              height: '100%',
              userSelect: 'none',
              // ベンダープレフィックス付きのため CSSProperties 型に無く、下の as で吸収
              WebkitUserDrag: 'none',
              width: '100%',
            } as React.CSSProperties
          }
        >
          {children}
          <ambientLight intensity={AMBIENT_LIGHT_INTENSITY} />
          <directionalLight
            castShadow
            intensity={DIRECTIONAL_LIGHT_INTENSITY}
            position={lightPosition}
            shadow-mapSize={DIRECTIONAL_LIGHT_SHADOW_MAP_SIZE}
          />
          <hemisphereLight args={HEMISPHERE_LIGHT_ARGS} />
          <BoxBotModel
            actionConfig={actionConfig}
            actions={actions}
            clickBindings={resolvedClickBindings}
            interactive={interactive}
            onClick={onClick}
            {...cfg}
            displayAreaRef={displayAreaRef}
            lineWidth={cfg.lineWidth ?? DEFAULTS.lineWidth * lineScale}
            shadowLiftRef={shadowLiftRef}
          />
          {shadowVariant === 'cast' ? (
            <CastShadow
              liftRef={shadowLiftRef}
              opacity={shadowOpacity}
              position={groundPosition}
            />
          ) : (
            <ContactShadow
              bodyDepth={cfg.body?.d ?? DEFAULTS.body.d}
              bodyWidth={cfg.body?.w ?? DEFAULTS.body.w}
              facing={cfg.rotationY ?? 0}
              liftRef={shadowLiftRef}
              opacity={shadowOpacity}
              position={groundPosition}
            />
          )}
          {orbit && (
            <OrbitControls
              enablePan={false}
              enableZoom={false}
              maxDistance={ORBIT_MAX_DISTANCE}
              minDistance={ORBIT_MIN_DISTANCE}
              target={ORBIT_TARGET}
            />
          )}
        </Canvas>
      </div>
    </Assembly>
  )
}
