import { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import {
  ActorsStoreProvider,
  useActorsStore,
} from '@/components/pages/expedition/_stores/actors'
import { ActorActionKind } from '@/components/pages/expedition/_stores/actors/types'

import { CAMERA_SCALE, PLAYER_ACTOR_ID } from './constants'

import { MoveOnAdjacentCellClick } from './_components/move-on-adjacent-cell-click'
import {
  HexStageHandleProvider,
  useHexStageHandleRef,
} from './_contexts/hex-stage-handle'
import { HexStageEventProvider, useHexStageEventListener } from './_events'
import { colRowToAxial, HexCell } from './_lib/hex'
import {
  ActorElementsStoreProvider,
  useActorElementsStore,
} from './_stores/actor-elements'

import { HexStage as StoryComponent } from '.'

/** 隣接クリック移動（`MoveOnAdjacentCellClick`）を付けて `HexStage` を描画する */
const HexStageWithAdjacentMove = (args: Story['args']) => (
  <>
    <MoveOnAdjacentCellClick />
    <StoryComponent {...DEFAULT_ARGS} {...args} />
  </>
)

const meta: Meta<typeof StoryComponent> = {
  component: StoryComponent,
  // HexStage はクリックを `HexStage-cell-click` で発行するのみのため、隣接クリック移動を
  // render 内の `MoveOnAdjacentCellClick` で補う（各 story の ActorsStoreProvider の内側に置くため）
  decorators: [
    (Story) => (
      <HexStageHandleProvider>
        <HexStageEventProvider>
          <ActorElementsStoreProvider>
            <Story />
          </ActorElementsStoreProvider>
        </HexStageEventProvider>
      </HexStageHandleProvider>
    ),
  ],
  render: (args) => <HexStageWithAdjacentMove {...args} />,
}

export default meta
type Story = StoryObj<typeof StoryComponent>

const DEFAULT_ARGS = {
  botSize: 60,
  cols: 5,
  hexSize: 40,
  rows: 5,
}

/** クリックごとにランダムなセルへ mob を spawn するボタン(store 動作確認用) */
const SpawnMobButton = () => {
  const spawnActor = useActorsStore((state) => state.spawnActor)
  const nextMobIndexRef = useRef(1)

  return (
    <button
      onClick={() => {
        const col = Math.floor(Math.random() * DEFAULT_ARGS.cols)
        const row = Math.floor(Math.random() * DEFAULT_ARGS.rows)

        spawnActor(`mob-${nextMobIndexRef.current}`, colRowToAxial(col, row))
        nextMobIndexRef.current += 1
      }}
      type="button"
    >
      mob追加
    </button>
  )
}

// provider は HexStage の外側に置く構成（issue #181 PR-A）。story では decorator で巻く。
// 初期 actor 構成が story ごとに異なるため decorator も story 単位で定義する
export const Default: Story = {
  args: DEFAULT_ARGS,
  decorators: [
    (Story) => (
      <ActorsStoreProvider
        initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
      >
        <Story />
      </ActorsStoreProvider>
    ),
  ],
}

export const WithMob: Story = {
  args: DEFAULT_ARGS,
  decorators: [
    (Story) => (
      <ActorsStoreProvider
        initialActors={{
          // col=2, row=2 の axial 座標(5x5 グリッドの中央付近、`colRowToAxial` 参照)
          'mob-1': { q: 2, r: 1 },
          [PLAYER_ACTOR_ID]: { q: 0, r: 0 },
        }}
      >
        <Story />
      </ActorsStoreProvider>
    ),
  ],
}

// store は HexStage の外側から直接操作できる(issue #215)。ボタンで spawnActor を
// 叩いても HexStage に props を渡し直す必要はなく、ActorsLayer だけが再レンダリングされる
export const SpawnableMob: Story = {
  args: DEFAULT_ARGS,
  decorators: [
    (Story) => (
      <ActorsStoreProvider
        initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
      >
        <SpawnMobButton />
        <Story />
      </ActorsStoreProvider>
    ),
  ],
}

/** player の到達(`HexStage-cell-reach`)セルを発行順に一覧表示する(ワープ時の到達確認用) */
const ReachLog = () => {
  /** 到達したセルの発行順の一覧 */
  const [reachedCells, setReachedCells] = useState<HexCell[]>([])

  useHexStageEventListener(
    'HexStage-cell-reach',
    useCallback((event) => {
      if (event.detail.actorId !== PLAYER_ACTOR_ID) return

      setReachedCells((cells) => [...cells, event.detail.cell])
    }, []),
  )

  return (
    <ol aria-label="到達ログ">
      {reachedCells.map((cell, index) => (
        <li key={index}>
          q={cell.q}, r={cell.r}
        </li>
      ))}
    </ol>
  )
}

/** クリックごとにランダムなセルへ player をワープさせる story 用 render(`HexStageHandle.warp` 動作確認用) */
const WarpRender = (args: Story['args']) => {
  /** `HexStage` の imperative API */
  const hexStageHandleRef = useHexStageHandleRef()

  return (
    <>
      <button
        onClick={() => {
          const col = Math.floor(Math.random() * DEFAULT_ARGS.cols)
          const row = Math.floor(Math.random() * DEFAULT_ARGS.rows)

          hexStageHandleRef.current?.warp(colRowToAxial(col, row))
        }}
        type="button"
      >
        ワープ
      </button>
      <MoveOnAdjacentCellClick />
      <StoryComponent {...DEFAULT_ARGS} {...args} ref={hexStageHandleRef} />
      <ReachLog />
    </>
  )
}

// ワープ後のクリック移動がワープ先から滑らかに始まることも確認する(issue #289)。
// 到達ログで、ワープ時はワープ先セルのみ到達が発行されることを確認できる
export const Warp: Story = {
  args: DEFAULT_ARGS,
  decorators: [
    (Story) => (
      <ActorsStoreProvider
        initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
      >
        <Story />
      </ActorsStoreProvider>
    ),
  ],
  render: (args) => <WarpRender {...args} />,
}

/** 吹き出しの追従の確認用に、player の頭上へ目印を注入する */
const OverlayMark = () => {
  /** player の頭上の注入先 */
  const container = useActorElementsStore(
    (state) => state.elements[PLAYER_ACTOR_ID]?.container,
  )

  return (
    container &&
    createPortal(
      <div
        aria-label="頭上の目印"
        style={{
          background: 'orange',
          height: 12,
          left: DEFAULT_ARGS.botSize / 2 - 6,
          position: 'absolute',
          top: -12,
          width: 12,
        }}
      />,
      container,
    )
  )
}

/** 視点をずらすボタン（表示領域の 1/4 ずつ） */
const PAN_BUTTONS = [
  { label: '左へ', ratio: { x: -0.25, y: 0 } },
  { label: '右へ', ratio: { x: 0.25, y: 0 } },
  { label: '上へ', ratio: { x: 0, y: -0.25 } },
  { label: '下へ', ratio: { x: 0, y: 0.25 } },
]

/** カメラの縮尺・盤面全体の表示・視点を変えられる story 用 render */
const CameraRender = (args: Story['args']) => {
  /** `HexStage` の imperative API */
  const hexStageHandleRef = useHexStageHandleRef()

  return (
    <>
      <label>
        縮尺
        <input
          defaultValue={CAMERA_SCALE.default}
          max={CAMERA_SCALE.max}
          min={CAMERA_SCALE.min}
          onChange={(e) =>
            hexStageHandleRef.current?.setCameraScale(Number(e.target.value))
          }
          step={0.1}
          type="range"
        />
      </label>
      <label>
        <input
          onChange={(e) =>
            hexStageHandleRef.current?.setFitsFloor(e.target.checked)
          }
          type="checkbox"
        />
        盤面全体
      </label>
      {PAN_BUTTONS.map(({ label, ratio }) => (
        <button
          key={label}
          onClick={() => hexStageHandleRef.current?.panCamera(ratio)}
          type="button"
        >
          {label}
        </button>
      ))}
      <button
        onClick={() => hexStageHandleRef.current?.resetCameraPan()}
        type="button"
      >
        bot へ戻す
      </button>
      <MoveOnAdjacentCellClick />
      <StoryComponent {...DEFAULT_ARGS} {...args} ref={hexStageHandleRef} />
      <OverlayMark />
    </>
  )
}

// 盤面全体の表示で縮小が要る広さ（10×10）にし、奥のマスの bot の頭が切れないことも確かめる
export const Camera: Story = {
  args: { ...DEFAULT_ARGS, cols: 10, initialTiltDeg: 55, rows: 10 },
  decorators: [
    (Story) => (
      <ActorsStoreProvider
        initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
      >
        <Story />
      </ActorsStoreProvider>
    ),
  ],
  render: (args) => <CameraRender {...args} />,
}

/** 時間の進む速さと、今のアクションを変えられる story 用 render */
const TimeScaleRender = (args: Story['args']) => {
  /** 時間の進む速さ */
  const [timeScale, setTimeScale] = useState(1)
  /** 今のアクション */
  const currentAction = useActorsStore(
    (state) => state.actors[PLAYER_ACTOR_ID].currentAction,
  )
  /** 今のアクションを変える */
  const setCurrentAction = useActorsStore((state) => state.setCurrentAction)

  return (
    <>
      <label>
        速さ {timeScale.toFixed(2)} 倍
        <input
          max={4}
          min={0}
          onChange={(e) => setTimeScale(Number(e.target.value))}
          step={0.25}
          type="range"
          value={timeScale}
        />
      </label>
      <label>
        今のアクション
        <select
          onChange={(e) =>
            setCurrentAction(
              PLAYER_ACTOR_ID,
              (e.target.value || undefined) as ActorActionKind | undefined,
            )
          }
          value={currentAction ?? ''}
        >
          <option value="">なし</option>
          <option value="move">移動（足踏み）</option>
          <option value="energy-out">EN 切れ（予防姿勢）</option>
        </select>
      </label>
      <HexStageWithAdjacentMove {...args} timeScale={timeScale} />
      <ReachLog />
    </>
  )
}

// 停止(0)では移動・足踏み・予防姿勢ともその位置で止まり、戻すと続きから動く。途中で確かめやすいよう移動を遅くする
export const TimeScale: Story = {
  args: { ...DEFAULT_ARGS, enableWalking: true, moveDurationMs: 1200 },
  decorators: [
    (Story) => (
      <ActorsStoreProvider
        initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
      >
        <Story />
      </ActorsStoreProvider>
    ),
  ],
  render: (args) => <TimeScaleRender {...args} />,
}

/** hover 中セルの表示文言 */
const formatHoveredCell = (cell: HexCell | undefined) =>
  cell ? `q=${cell.q}, r=${cell.r}` : 'なし'

/**
 * hover 中セルを表示する(`HexStage-cell-hover` の動作確認用)
 *
 * - hover の変化を state に持たず、ref 経由で DOM の `textContent` を直接書き換える。\
 *   hover しても本 component・`HexStage` とも再レンダリングされない
 * - React が子要素を描画しない空要素へのみ書き込む(React の差分更新と衝突させない)
 */
const HoveredCellLabel = () => {
  /** 表示先の要素 */
  const labelRef = useRef<HTMLParagraphElement>(null)

  useHexStageEventListener(
    'HexStage-cell-hover',
    useCallback((event) => {
      if (!labelRef.current) return

      labelRef.current.textContent = formatHoveredCell(event.detail.cell)
    }, []),
  )

  return (
    <p
      aria-label="hover 中のセル"
      // 初期表示(hover なし)。マウント時に1度だけ書き込む
      ref={useCallback((el: HTMLParagraphElement | null) => {
        labelRef.current = el
        if (el) el.textContent = formatHoveredCell(undefined)
      }, [])}
    />
  )
}

// セル間の移動では解除(なし)を挟まず、layer 外へ出た時のみ「なし」になる(PR #308)
export const CellHover: Story = {
  args: DEFAULT_ARGS,
  decorators: [
    (Story) => (
      <ActorsStoreProvider
        initialActors={{ [PLAYER_ACTOR_ID]: { q: 0, r: 0 } }}
      >
        <HoveredCellLabel />
        <Story />
      </ActorsStoreProvider>
    ),
  ],
}
