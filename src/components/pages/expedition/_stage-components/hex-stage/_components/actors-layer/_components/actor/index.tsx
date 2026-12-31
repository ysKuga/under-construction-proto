import { CSSProperties, memo, useCallback, useRef } from 'react'

import { useActorsStore } from '@/components/pages/expedition/_stores/actors'
import {
  armToggleAction,
  bodyBobbingAction,
  BoxBot01,
  energyOutAction,
  faceAction,
  walkingAction,
  walkingResetAction,
} from '@/components/theater/figure/box-bot'
import { Actor as ActorType } from '@/types/theater/actor'

import { useEffectCellReach } from '../../../../_hooks/use-effect-cell-reach'
import {
  computeHexGridBounds,
  hexCellCenter,
} from '../../../../_lib/hex-layout'
import { computeWalkCycleSec } from '../../../../_lib/walk-cycle'
import { useActorElementsStore } from '../../../../_stores/actor-elements'

import { useEffectEnergyOutOnAction } from './_hooks/use-effect-energy-out-on-action'
import { useEffectMotionOnMove } from './_hooks/use-effect-motion-on-move'
import { useEffectPositionTimeScale } from './_hooks/use-effect-position-time-scale'

type ActorProps = {
  /** 描画する actor */
  actorId: ActorType['id']
  /** 歩行中の体の上下(body-bobbing)の最大持ち上げ量(world)（省略時は `BODY_BOBBING_DEFAULTS.height`） */
  bodyBobHeight?: number
  /** 列数 */
  cols: number
  /** 移動中に walking action(歩行モーション)を再生するか */
  enableWalking: boolean
  /** 六角形の外接円半径 (px) */
  hexSize: number
  /** walking の脚振り角の振幅(rad)（省略時は `WALKING_DEFAULTS.swingAngle`） */
  legSwingAngle?: number
  /** walking の脚振り周期(`cycleSec`)の上限(秒) */
  maxWalkCycleSec: number
  /** セル間移動アニメーションの所要時間(ms) */
  moveDurationMs: number
  /** 行数 */
  rows: number
  /** bot の一辺 px。マスサイズとは独立 */
  size: number
  /** 時間の進む速さ（1: 等倍、0: 停止） */
  timeScale: number
}

/**
 * face / walking / walkingReset / bodyBobbing / energyOut / armToggle を有効化する(jump/spin 等は無効のまま)
 *
 * - 配列の順 = `useFrame` の実行順。bodyBobbing は walking が書いた脚 swing を読むため walking より後
 */
const ACTIONS = [
  faceAction,
  walkingAction,
  walkingResetAction,
  bodyBobbingAction,
  energyOutAction,
  armToggleAction,
]

/**
 * 腕振り角の振幅(rad)。前後 90 度ずつ(合計可動域 180 度)に固定する
 *
 * - `Math.sin(phase) * ARM_SWING_ANGLE` が rotation.x へそのまま入るため、
 *   振幅 = 中心(直立)から前後それぞれの最大角。180 度(`Math.PI`)を振幅に
 *   使うと前後 180 度ずつ(合計 360 度、1 回転)になってしまうため π/2 にする
 */
const ARM_SWING_ANGLE = Math.PI / 2

/**
 * 脚振り周期の上限未満の区間で周期を縮める指数(`computeWalkCycleSec` 参照)
 *
 * - 1 で線形連動(1 マスあたり常に 1 歩)。1 超で速い移動ほど 1 マスあたりの歩数が増える
 */
const WALK_CADENCE_EXPONENT = 1.5

/**
 * walking の速度収束レート(`speedApproachRate`)の基準値。`cycleSec` = 1 のときの値
 *
 * - `cycleSec` に反比例させ、周期が短いほど速く収束させる(`cycleSec` 計算の隣で使用)。
 *   box-bot 既定のレートのまま hex-stage の短い `moveDurationMs`(数百 ms)で使うと、
 *   歩行の減速だけで数秒かかり「到着後も行進が続く」ように見えるため
 * - box-bot 既定値(`WALKING_DEFAULTS.speedApproachRate` = 3)より大きくする。3 だと
 *   時定数が `cycleSec / 3` となり、1 マス単発移動では加速しきる前に到着して
 *   ほとんど振らずに終わるため
 */
const BASE_SPEED_APPROACH_RATE = 10

/** 本体を包む要素のスタイル。床からの高さ（`setActorHeight`）だけ持ち上げる */
const BODY_STYLE: CSSProperties = {
  translate: '0 calc(var(--actor-height, 0) * -1px)',
}

/** 影の大きさ・濃さの割合。床で 1、高さ 200px（拡縮前）以上で 0 */
const SHADOW_RATIO = 'clamp(0, 1 - var(--actor-height, 0) / 200, 1)'

/**
 * 床に落ちる影のスタイル
 *
 * - bot の canvas 内の接地影は、本体を持ち上げると一緒に浮くため使わない（`shadowOpacity={0}`）
 * - 中心を足元（上端から 88%、落下の演出の `FOOT_ORIGIN` と同じ）に合わせる
 * - 直立した面へ描くため、床の傾きの分だけ縦に潰し、床に寝ているように見せる
 */
const SHADOW_STYLE: CSSProperties = {
  backgroundColor: 'rgba(15, 23, 42, 0.3)',
  borderRadius: '50%',
  height: '38%',
  left: '31%',
  opacity: SHADOW_RATIO,
  pointerEvents: 'none',
  position: 'absolute',
  scale: SHADOW_RATIO,
  top: '69%',
  transform: 'scaleY(cos(var(--floor-tilt)))',
  width: '40%',
}

/**
 * hex グリッド上の actor 1 体 (box-bot-01)
 *
 * - player・mob を区別しない。どの actor も同じ描画・挙動を持つ
 * - 自分の情報（現在セル・移動種別・今のアクション等）を actors store から selector 購読し、自分の移動でのみ再レンダリングする
 * - 現在セル中心へ絶対配置する。座標計算は `GeoLayer` と同じ `hexCellCenter`/
 *   `computeHexGridBounds` を共有し、セルの見た目位置とズレないようにする
 * - 床の rotateX を打ち消す逆 rotateX で、傾いた床の上でも直立させる（stage-06 の
 *   `ActorsLayer` と同一手法）
 * - 移動の指示（store の位置の更新）を受けて自身で向きを変え、今のアクションが移動の間だけ
 *   歩く（`useEffectMotionOnMove`）
 * - 今のアクションが EN 切れの間だけ予防姿勢をとる（`useEffectEnergyOutOnAction`）
 * - 移動種別が `warp` のときは `left`/`top` の transition を 0ms にし、移動先へ即座に
 *   描画する（issue #289）
 * - `walking` action の脚振り周期(`cycleSec`)を `moveDurationMs` と連動させる。
 *   上限(`maxWalkCycleSec`)と指数(`WALK_CADENCE_EXPONENT`)の意図は `computeWalkCycleSec` 参照
 * - 画面の移動（`useEffectPositionTimeScale`）・bot の動きとも `timeScale` に合わせる
 * - 描画位置がセル中心に到達したら `HexStage-cell-reach` を発行する（`useEffectCellReach`）
 * - 位置決め div 内にオーバーレイ追従先(アンカー) DOM を用意し、
 *   actor-elements store へ登録する（issue #137）。注入用コンテナは floor の 3D 空間外の `ActorOverlayLayer` が持つ
 * - 本体を包む DOM も actor-elements store へ登録する。演出はこの DOM を伸び縮みさせる（着地の弾み）
 * - 床からの高さ（CSS 変数 `--actor-height`）から、本体の位置と影の大きさ・濃さを決める。
 *   高さは演出・持ち上げが `setActorHeight` で書く
 * - `React.memo` 化済み
 */
export const Actor = memo((props: ActorProps) => {
  const {
    actorId,
    bodyBobHeight,
    cols,
    enableWalking,
    hexSize,
    legSwingAngle,
    maxWalkCycleSec,
    moveDurationMs,
    rows,
    size,
    timeScale,
  } = props

  /**
   * actor の情報
   *
   * - `eventTarget`: bot と共有する。呼び出し元は同じ actorId で store から引き、action を dispatch する
   */
  const { cell, currentAction, eventTarget, moveKind } = useActorsStore(
    (state) => state.actors[actorId],
  )
  /** 表示に使う DOM を store へ登録する */
  const registerElement = useActorElementsStore(
    (state) => state.registerElement,
  )
  /**
   * アンカー DOM を登録する ref コールバック
   *
   * - 移動のたび再レンダリングされるため、参照を固定して登録解除→再登録の
   *   繰返し(store 更新の連鎖)を避ける
   */
  const registerAnchor = useCallback(
    (el: HTMLDivElement | null) => registerElement(actorId, 'anchor', el),
    [actorId, registerElement],
  )
  /** 本体を包む DOM を登録する ref コールバック（参照を固定する理由は `registerAnchor` と同じ） */
  const registerBody = useCallback(
    (el: HTMLDivElement | null) => registerElement(actorId, 'body', el),
    [actorId, registerElement],
  )
  /** 位置決め要素(セル中心への到達判定で描画位置を読む) */
  const positionRef = useRef<HTMLDivElement>(null)

  useEffectMotionOnMove(
    eventTarget,
    cell,
    moveKind,
    currentAction,
    cols,
    rows,
    enableWalking,
  )

  useEffectEnergyOutOnAction(eventTarget, currentAction)

  useEffectCellReach(
    actorId,
    positionRef,
    cell,
    cols,
    rows,
    hexSize,
    moveDurationMs,
    timeScale,
  )

  useEffectPositionTimeScale(positionRef, timeScale)

  /**
   * `left`/`top` の transition 所要時間(ms)
   *
   * - ワープ時は 0 にし、移動先へ即座に描画する。CSS transition は変更後のスタイルの
   *   値が効くため、次の通常移動ではワープ先から通常どおり滑らかに移動する
   */
  const positionDurationMs = moveKind === 'warp' ? 0 : moveDurationMs
  /** 現在セル中心の座標(px) */
  const center = hexCellCenter(
    cell,
    hexSize,
    computeHexGridBounds(cols, rows, hexSize),
  )

  /** 位置決め div のスタイル */
  const style: CSSProperties = {
    height: size,
    left: center.x,
    position: 'absolute',
    top: center.y,
    transform: 'translate(-50%, -53%) rotateX(calc(-1 * var(--floor-tilt)))',
    transformOrigin: 'center bottom',
    transition: `left ${positionDurationMs}ms linear, top ${positionDurationMs}ms linear, transform ${moveDurationMs}ms linear`,
    width: size,
  }

  /** walking の脚振り周期(秒)。移動時間から算出する(`computeWalkCycleSec` 参照) */
  const cycleSec = computeWalkCycleSec(
    moveDurationMs,
    maxWalkCycleSec,
    WALK_CADENCE_EXPONENT,
  )

  /** `cycleSec` に反比例させた歩行の速度収束レート(`BASE_SPEED_APPROACH_RATE` 参照) */
  const speedApproachRate = BASE_SPEED_APPROACH_RATE / cycleSec

  return (
    <div ref={positionRef} style={style}>
      {/* 本体より先に置き、本体の後ろに描く */}
      <div style={SHADOW_STYLE} />
      <div ref={registerBody} style={BODY_STYLE}>
        <BoxBot01
          actionConfig={{
            bodyBobbing: {
              ...(bodyBobHeight !== undefined && { height: bodyBobHeight }),
              // 正規化基準を脚振り角へ揃える（ずれると頂点で頭打ち・最大量未達になる）
              ...(legSwingAngle !== undefined && { swingRef: legSwingAngle }),
            },
            walking: {
              armSwingAngle: ARM_SWING_ANGLE,
              cycleSec,
              speedApproachRate,
              // defineAction が {...defaults, ...override} でマージするため、
              // undefined を明示的に含めると既定値を上書きしてしまう。省略する
              ...(legSwingAngle !== undefined && { swingAngle: legSwingAngle }),
            },
          }}
          actions={ACTIONS}
          eventTarget={eventTarget}
          orbit={false}
          shadowOpacity={0}
          style={{ height: size, width: size }}
          timeScale={timeScale}
        />
      </div>
      <div
        ref={registerAnchor}
        style={{ inset: 0, pointerEvents: 'none', position: 'absolute' }}
      />
    </div>
  )
})

Actor.displayName = 'Actor'
