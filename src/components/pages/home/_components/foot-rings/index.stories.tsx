import { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'

import { BoxBot } from '@/components/samples/figure/box-bot'

import { FootRings as StoryComponent } from '.'

const meta: Meta<typeof StoryComponent> = {
  argTypes: {
    count: { control: { max: 3, min: 0, step: 1, type: 'range' } },
  },
  component: StoryComponent,
  render: (args) => (
    <BoxBot canvasHeight={640} mode="3d">
      <StoryComponent {...args} />
    </BoxBot>
  ),
}

export default meta
type Story = StoryObj<typeof StoryComponent>

export const Default: Story = {
  args: { count: 3 },
}

/** 頭・胴のクリックで輪を 1 つずつ重ねる */
const ClickRender = () => {
  /** 表示する輪の数 */
  const [count, setCount] = useState(0)

  return (
    <BoxBot
      canvasHeight={640}
      mode="3d"
      onClick={() => setCount((prev) => prev + 1)}
    >
      <StoryComponent count={count} />
    </BoxBot>
  )
}

export const Click: Story = {
  args: { count: 0 },
  render: () => <ClickRender />,
}
