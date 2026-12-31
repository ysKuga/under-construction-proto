import { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Perf } from 'r3f-perf'
import * as React from 'react'

import { StyledDiv } from '@/components/samples/_parts/_base/part-base'
import { Button } from '@/components/ui/button'
import { useEventListener } from '@/hooks/event'

import { LEG_CYCLE_SEC } from './_components/box-bot-3d/_components/box-bot-model/index.constants'
import type { LegStyle } from './_components/box-bot-3d/_components/box-bot-model/index.types'
import { useBoxBotActionDispatcher } from './_components/box-bot-3d/_components/box-bot-model/use-box-bot-action-dispatcher'

import { ACTION_DROP_END, BoxBot as StoryComponent } from '.'

const meta: Meta<typeof StoryComponent> = {
  component: StoryComponent,
}

export default meta
type Story = StoryObj<typeof StoryComponent>

export const Mode2D: Story = {
  args: {
    mode: '2d',
  },
}

export const Mode3D: Story = {
  args: {
    mode: '3d',
  },
  render: (args) => (
    <div>
      <StoryComponent {...args}>
        <Perf position="top-left" />
      </StoryComponent>
    </div>
  ),
}

/** 3D、回転停止 */
export const Static: Story = {
  args: {
    autoRotate: false,
    interactive: false,
    mode: '3d',
    orbit: false,
  },
}

/** 3D、回転速度を変更 */
export const SlowRotate: Story = {
  args: {
    mode: '3d',
    rotateSpeed: 0.15,
  },
}

/**
 * canvasWidth / canvasHeight で Canvas だけ広げる(bot の見かけは不変)
 *
 * - `canvasWidth="100vw"` で幅を画面いっぱいへ。左右に見える範囲だけ拡張する
 * - `canvasHeight={640}` で高さを広げ、拡大(ズームイン)しても頭が Canvas 外へ
 *   切れないようにする(トップページと同じ値)。fov を拡大率ぶん広げるため bot の
 *   見かけの大きさは不変
 * - Canvas は設置領域(Assembly)の中心を基準に広がるため、設置領域を画面中央へ
 *   置くと bot も画面中央に来る(トップページと同じ flex 中央寄せで再現)
 * - `100vw` を渡すため、横スクロール防止に外側で `overflow-x: clip`
 */
export const FullWidth: Story = {
  render: () => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        height: '100vh',
        justifyContent: 'center',
        overflowX: 'clip',
      }}
    >
      <StoryComponent canvasHeight={640} canvasWidth="100vw" mode="3d" />
    </div>
  ),
}

/** style 経由でサイズ変更(枠線付き、96px 以下の縮小時の崩れ調査用) */
export const Sizes: Story = {
  render: () => (
    <div style={{ alignItems: 'flex-end', display: 'flex', gap: 16 }}>
      {[600, 320, 200, 120, 96, 64, 48, 32].map((size) => (
        <StoryComponent
          key={size}
          mode="3d"
          style={{ height: size, outline: '1px solid red', width: size }}
        />
      ))}
    </div>
  ),
}

/** 升目表示との組み合わせ */
export const Grid: Story = {
  render: () => {
    const cols = 5
    const rows = 3
    const cellSize = 72

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
        }}
      >
        {Array.from({ length: cols * rows }).map((_, i) => (
          <StyledDiv key={i} style={{ position: 'relative' }}>
            {i === Math.floor((cols * rows) / 2) && (
              <StoryComponent
                mode="2d"
                style={{
                  height: cellSize,
                  position: 'absolute',
                  width: cellSize,
                }}
              />
            )}
          </StyledDiv>
        ))}
      </div>
    )
  },
}

/**
 * 基準 fov(deg)
 *
 * - Grid3D/Circle が意図した見た目のスケールを保つための基準値。BoxBot3D の\
 *   デフォルト fov とは独立させている。tan 比のスケーリング計算(`fovForScale`)は\
 *   非線形のため、BoxBot3D デフォルトに追従させると(fov を広げる方向の変更で)\
 *   Canvas 拡大率が同じでも実効 fov が急激に広がり、本体が縮小して見えてしまう
 */
const BASE_FOV = 42

/**
 * Canvas 拡大率ぶん fov を広げ、本体の見かけの大きさを一定に保つ
 *
 * - fov 固定のまま Canvas を拡大すると、同じ world サイズの本体がより多くのピクセルで描画され、本体自体が大きく見えてしまう。拡大率に応じて画角を広げることで、表示範囲(はみ出しの許容量)だけを広げる
 */
const fovForScale = (baseSize: number, canvasSize: number) =>
  (2 *
    Math.atan(Math.tan((BASE_FOV * Math.PI) / 360) * (canvasSize / baseSize)) *
    180) /
  Math.PI

/**
 * 升目表示との組み合わせ(3D)
 *
 * - style.height/width は box-bot-3d 内部で Assembly(レイアウト占有範囲)のサイズとして\
 *   扱われるため、cellSize をそのまま渡すだけで Assembly がセルにちょうど収まる。\
 *   Canvas(fall/jump 等の可動域込み実サイズ)は box-bot-3d 側で自動的に一回り大きく\
 *   確保・中心配置されるため、本体の見かけの大きさを調整する fov 指定は不要
 * - 全セルへ bot(StoryComponent)を直接 grid アイテムとして並べる形式にした。\
 *   `position: absolute` + `transform: translate` で 1 体だけ中央寄せする方式は、\
 *   Canvas のページ内絶対位置をずらすと内部の描画結果が原因不明にズレる現象があり撤回\
 *   (詳細は下記「はみ出し原因」参照)
 * - はみ出し原因: `orbit={false}` 時、`box-bot-3d` の Canvas は `OrbitControls`\
 *   自体がマウントされず `target`(`ORBIT_TARGET`)への lookAt が一切適用されないため、\
 *   キャリブレーション前提(`BODY_HEIGHT_RATIO`/`VERTICAL_OFFSET_RATIO`)の見え方から\
 *   ズレていた。box-bot-3d 側で Canvas `onCreated` に明示 lookAt を追加して解消済み\
 *   (`orbit={true}` 時は OrbitControls が毎フレーム上書きするため無害)。`outline` と\
 *   下記の独立 bot(升目制約なし)は回帰確認用に残している
 */
export const Grid3D: Story = {
  parameters: {
    // Canvas(r3f) 16 個同時マウントのため Chromatic の 15 秒 load timeout を
    // 超過する(GPU 無し software rendering、ローカル実測で全 Canvas 揃うまで
    // 約 11 秒)。visual regression 対象から除外する
    chromatic: { disable: true },
  },
  render: () => {
    const cols = 5
    const rows = 3
    const cellSize = 96

    return (
      <div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => (
            <StoryComponent
              key={i}
              mode="3d"
              orbit={false}
              style={{
                boxSizing: 'border-box',
                height: cellSize,
                outline: '1px solid red',
                width: cellSize,
              }}
            />
          ))}
        </div>
        {/* 升目制約を受けない、通常サイズの独立 bot(比較用) */}
        <StoryComponent
          mode="3d"
          orbit={false}
          style={{ marginTop: 32, outline: '1px solid red' }}
        />
      </div>
    )
  },
}

/**
 * 腕含む本体シルエットの実測幅(px)
 *
 * - cellSize = 120 のときの値。box-bot-3d のカメラ設定(fov/ORBIT_TARGET)に\
 *   依存するため、それらを変更した場合は再計測が必要
 */
const BODY_WIDTH_AT_120 = 51
/**
 * 腕含む本体シルエットの実測高さ(px)
 *
 * - cellSize = 120 のときの値。box-bot-3d のカメラ設定(fov/ORBIT_TARGET)に\
 *   依存するため、それらを変更した場合は再計測が必要
 */
const BODY_HEIGHT_AT_120 = 48
/** 隣接ペアの重なり量(本体サイズに対する比率) */
const OVERLAP_RATIO = 0.25

/** 中心間距離が size*(1-OVERLAP_RATIO) になるよう、セル index 1 つぶんの寄せ量を返す */
const overlapOffsetPerIndex = (bodySize: number, cellSize: number) =>
  bodySize * (1 - OVERLAP_RATIO) - cellSize

/**
 * three(WebGL) 実装同士が重なり合った場合の見え方を確認
 *
 * - 本体の 1/4 ほどが隣とだけ重なるよう、セル間隔を本体サイズ基準まで詰める(セル index に比例したオフセットの累積で表現)。縦横で本体の幅・高さが異なるため、それぞれ別に計算する。zIndex で重なり順を明示
 * - Canvas 同士が重なると、上の Canvas が透明部分もヒットテストを奪うため下側の本体はクリックできない(WebGL 描画は DOM 上ただの矩形として扱われ、透明ピクセルを判定してクリックを下へ透過させる標準機構がない)。ここでは表示確認が目的のため interactive を無効にしている
 */
export const OverlapGrid3D: Story = {
  render: () => {
    const cols = 3
    const rows = 2
    const cellSize = 120

    const offsetPerCol = overlapOffsetPerIndex(BODY_WIDTH_AT_120, cellSize)
    const offsetPerRow = overlapOffsetPerIndex(BODY_HEIGHT_AT_120, cellSize)

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
        }}
      >
        {Array.from({ length: cols * rows }).map((_, i) => {
          const col = i % cols
          const row = Math.floor(i / cols)
          const dx = col * offsetPerCol
          const dy = row * offsetPerRow

          return (
            <StyledDiv key={i} style={{ position: 'relative' }}>
              <StoryComponent
                interactive={false}
                mode="3d"
                orbit={false}
                style={{
                  height: cellSize,
                  left: dx,
                  position: 'absolute',
                  top: dy,
                  width: cellSize,
                  zIndex: i,
                }}
              />
            </StyledDiv>
          )
        })}
      </div>
    )
  },
}

/** Circle の円のサイズ(px) */
const CIRCLE_SIZE = 240
/** Circle の canvasSize デフォルト値(px) */
const CIRCLE_DEFAULT_CANVAS_SIZE = 360

/**
 * 円形の背景の上に本体を重ねて表示
 *
 * - Canvas は 1 枚のラスタのため、border-radius + overflow:hidden でクリップすると本体も影も一律に切り取られる。ここでは円形の背景 div と、クリップしない一回り大きい Canvas を重ね、本体が円の外へはみ出せるようにする
 * - canvasSize(Canvas の一辺)は控え目にすると見切れの原因になるため、args から調整可能にしておく。本体の見かけの大きさが変わらないよう、拡大率に応じて fov も合わせて調整する
 */
export const Circle: StoryObj<{
  /**
   * Canvas の一辺(px)
   *
   * - 円より大きくするほどはみ出しの許容量が増える
   */
  canvasSize?: number
}> = {
  args: {
    canvasSize: CIRCLE_DEFAULT_CANVAS_SIZE,
  },
  argTypes: {
    canvasSize: {
      control: { max: 800, min: CIRCLE_SIZE, step: 20, type: 'range' },
    },
  },
  render: (args) => {
    const circleSize = CIRCLE_SIZE
    const canvasSize = args.canvasSize ?? CIRCLE_DEFAULT_CANVAS_SIZE
    const padding = (canvasSize - circleSize) / 2

    return (
      <div style={{ padding }}>
        <div
          style={{
            height: circleSize,
            position: 'relative',
            width: circleSize,
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '50%',
              inset: 0,
              position: 'absolute',
            }}
          />
          <StoryComponent
            fov={fovForScale(circleSize, canvasSize)}
            mode="3d"
            style={{
              height: canvasSize,
              left: '50%',
              position: 'absolute',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: canvasSize,
            }}
          />
        </div>
      </div>
    )
  },
}

type WalkingArgs = {
  /** body 全体の bobbing を有効にするか */
  bodyBobbing?: boolean
}

/**
 * walking(脚 swing)・marching(脚 bob)action の挙動確認
 *
 * - 歩く/止まるボタン + 歩き方(swing/bob)の切替 + 速度スライダーを画面内に直接配置し、\
 *   body bobbing の有効/無効(Controls パネル)と組合せて確認できる。body bobbing は\
 *   脚の実際の動きから高さを計算するため、常に連動する
 * - マウント時に自動で歩き始める。`BoxBotModel` の `autoWalk` props で Canvas 内部\
 *   (マウント完了後)から直接 ref をセットする。r3f の Canvas は別 reconciler root で\
 *   非同期に初期化されるため、外部の `useEffect` から `useBoxBotActionDispatcher` 経由で\
 *   toggle を発行すると listener 登録前にイベントが発行されるタイミング競合の余地があり、\
 *   その回避のため
 * - 歩行中に legStyle を切り替えると、その場で歩き方が変わる(旧方式を止めて新方式を開始する)。\
 *   こちらは Canvas マウント後の操作のためタイミング競合がなく、\
 *   `useBoxBotActionDispatcher` 経由の toggle のままでよい
 */
export const Walking: StoryObj<WalkingArgs> = {
  args: {
    bodyBobbing: true,
  },
  argTypes: {
    bodyBobbing: { control: 'boolean' },
  },
  render: (args) => {
    const [eventTarget] = React.useState(() => new EventTarget())
    const { marchingToggle, walkingToggle } =
      useBoxBotActionDispatcher(eventTarget)
    const [walking, setWalking] = React.useState(true)
    const [legStyle, setLegStyle] = React.useState<LegStyle>('swing')
    const [legCycle, setLegCycle] = React.useState(LEG_CYCLE_SEC)
    const legStyleRef = React.useRef(legStyle)

    const toggleByStyle = (style: LegStyle) => {
      if (style === 'bob') void marchingToggle()
      else void walkingToggle()
    }

    // legStyle 切替。歩行中のみ、旧方式を止めて新方式を開始する(初回マウントは
    // autoWalk props に任せるため、legStyleRef の初期値と一致し何もしない)
    React.useEffect(() => {
      if (legStyleRef.current === legStyle) return
      if (walking) {
        toggleByStyle(legStyleRef.current)
        toggleByStyle(legStyle)
      }
      legStyleRef.current = legStyle
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [legStyle])

    return (
      <div>
        <div
          style={{
            alignItems: 'center',
            display: 'flex',
            gap: 12,
            position: 'relative',
            zIndex: 10,
          }}
        >
          <Button
            onClick={() => {
              toggleByStyle(legStyle)
              setWalking((v) => !v)
            }}
            type="button"
            variant="outline"
          >
            {walking ? 'Stop' : 'Walk'}
          </Button>
          <select
            onChange={(e) => setLegStyle(e.target.value as LegStyle)}
            value={legStyle}
          >
            <option value="swing">swing</option>
            <option value="bob">bob</option>
          </select>
          <label style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
            speed
            <input
              max={2}
              min={0.1}
              onChange={(e) => setLegCycle(Number(e.target.value))}
              step={0.05}
              type="range"
              value={legCycle}
            />
          </label>
        </div>
        <StoryComponent
          autoWalk={legStyle}
          bodyBobbing={args.bodyBobbing}
          eventTarget={eventTarget}
          legCycle={legCycle}
          mode="3d"
          style={{ outline: '1px solid red' }}
        />
      </div>
    )
  },
}

/**
 * fall(転倒)・getUp(起き上がり)action の挙動確認
 *
 * - 直立時のみ fall が、倒れている時のみ getUp が実際に発火する(内部ガード)。\
 *   誤ったタイミングでクリックしても無視されるだけなので、ボタンは常時 2 つとも表示する
 * - addon パネル(Controls/Actions 等)を無効化しつつ、Canvas 高さも既定(480px)より\
 *   低くしている。狭いウィンドウでも、パネルの有無に関わらず Canvas 自体の絶対的な\
 *   高さがビューポートを超えれば見切れるため、両方の対策が必要だった。args を持たない\
 *   story のため showPanel 無効化に実害なし
 */
export const Fall: Story = {
  parameters: {
    options: { showPanel: false },
  },
  render: () => {
    const [eventTarget] = React.useState(() => new EventTarget())
    const { fall, getUp } = useBoxBotActionDispatcher(eventTarget)

    return (
      <div>
        <div
          style={{
            alignItems: 'center',
            display: 'flex',
            gap: 12,
            position: 'absolute',
            top: 0,
            zIndex: 10,
          }}
        >
          <Button onClick={() => void fall()} type="button" variant="outline">
            Fall
          </Button>
          <Button onClick={() => void getUp()} type="button" variant="outline">
            Get Up
          </Button>
        </div>
        <StoryComponent
          eventTarget={eventTarget}
          mode="3d"
          style={{ height: 300, marginLeft: 300, marginTop: 50 }}
        />
      </div>
    )
  },
}

/** drop(床の下へ落ちる)action の挙動確認。落ち終わると「落ち終わり」を表示する */
export const Drop: Story = {
  render: () => {
    const [eventTarget] = React.useState(() => new EventTarget())
    const { drop, jump } = useBoxBotActionDispatcher(eventTarget)
    /** 落ち終わったか */
    const [isEnded, setIsEnded] = React.useState(false)

    useEventListener(ACTION_DROP_END, () => setIsEnded(true), {
      target: eventTarget,
    })

    return (
      <div>
        <div className="absolute top-0 z-10 flex items-center gap-3">
          <Button onClick={() => void drop()} type="button" variant="outline">
            Drop
          </Button>
          <Button onClick={() => void jump()} type="button" variant="outline">
            Jump
          </Button>
          {isEnded && <span>落ち終わり</span>}
        </div>
        <StoryComponent
          eventTarget={eventTarget}
          mode="3d"
          style={{ height: 300, marginLeft: 300, marginTop: 50 }}
        />
      </div>
    )
  },
}
