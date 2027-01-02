import { Meta, StoryObj } from '@storybook/nextjs-vite'
import { ComponentProps, useState } from 'react'

import { StageNotice as StoryComponent } from '.'

/** 仮のステージの下部へ帯を重ねる。クリックで消え、ボタンで出し直す */
const NoticeOnStage = (props: ComponentProps<typeof StoryComponent>) => {
  /** 帯を表示するか */
  const [visible, setVisible] = useState(props.visible)

  return (
    <div className="relative h-60 bg-gray-100 p-4">
      <button
        className="rounded border border-gray-300 bg-white px-3 py-1 text-sm"
        onClick={() => setVisible(!visible)}
        type="button"
      >
        出す・消す
      </button>
      <div className="pointer-events-none absolute inset-x-0 bottom-9">
        <StoryComponent
          {...props}
          onClick={() => setVisible(false)}
          visible={visible}
        />
      </div>
    </div>
  )
}

const meta: Meta<typeof StoryComponent> = {
  args: { visible: true },
  component: StoryComponent,
  parameters: { layout: 'fullscreen' },
  render: (args) => <NoticeOnStage {...args} />,
}

export default meta
type Story = StoryObj<typeof StoryComponent>

export const Default: Story = {
  args: { children: 'ゴールの旗を目指そう', tone: 'objective' },
}

export const EnergyOut: Story = {
  args: { children: 'EN 切れ！ アイテムで補給しよう', tone: 'alert' },
}

export const Goal: Story = {
  args: {
    children: 'ゴール！ bot をクリックして次のステージへ',
    tone: 'goal',
  },
}

/** `Adjust` で動かす見た目の値 */
type AdjustArgs = {
  /** 背景の不透明度 */
  backgroundOpacity: number
  /** 消える動きの時間（ms） */
  exitMs: number
  /** 背景が 1 周期流れる秒数 */
  flowSec: number
  /** 文字の大きさ（px） */
  fontSize: number
  /** 文の上下の余白（px） */
  paddingY: number
}

/**
 * 見た目の値を Controls で動かし、3 つの配色をまとめて見る
 *
 * - 初期値は component の現在の値
 * - 値を決めて component へ反映した後、削除する
 */
export const Adjust: StoryObj<AdjustArgs> = {
  args: {
    backgroundOpacity: 1,
    exitMs: 200,
    flowSec: 4,
    fontSize: 14,
    paddingY: 8,
  },
  argTypes: {
    backgroundOpacity: {
      control: { max: 1, min: 0.3, step: 0.05, type: 'range' },
    },
    exitMs: { control: { max: 1000, min: 0, step: 50, type: 'range' } },
    flowSec: { control: { max: 12, min: 0.5, step: 0.5, type: 'range' } },
    fontSize: { control: { max: 32, min: 10, step: 1, type: 'range' } },
    paddingY: { control: { max: 40, min: 0, step: 1, type: 'range' } },
  },
  parameters: {
    controls: {
      include: [
        'backgroundOpacity',
        'exitMs',
        'flowSec',
        'fontSize',
        'paddingY',
      ],
    },
  },
  render: ({ backgroundOpacity, exitMs, flowSec, fontSize, paddingY }) => (
    <div className="flex flex-col gap-4">
      {/* component へ調整用の props を足さず、story から値を上書きする */}
      <style>{`
        output > button[data-visible] {
          font-size: ${fontSize}px;
          line-height: calc(20 / 14);
          padding-block: ${paddingY}px;
          transition-duration: ${exitMs}ms;
        }
        output > button[data-visible]::before {
          animation-duration: ${flowSec}s;
          opacity: ${backgroundOpacity};
        }
      `}</style>
      {[Default, EnergyOut, Goal].map(({ args }) => (
        <NoticeOnStage
          key={args?.tone}
          onClick={() => undefined}
          tone={args?.tone ?? 'objective'}
          visible
        >
          {args?.children}
        </NoticeOnStage>
      ))}
    </div>
  ),
}
