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
        {props.exit ?? 'fade'}: 出す・消す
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

/** 消える動きを見比べる */
export const Exits: Story = {
  args: Default.args,
  render: (args) => (
    <div className="flex flex-col gap-4">
      <NoticeOnStage {...args} exit="fade" />
      <NoticeOnStage {...args} exit="slideDown" />
      <NoticeOnStage {...args} exit="slideRight" />
    </div>
  ),
}
