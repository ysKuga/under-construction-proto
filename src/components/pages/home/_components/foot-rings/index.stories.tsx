import { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'

import {
  BoxBot,
  useBoxBotActionDispatcher,
} from '@/components/samples/figure/box-bot'
import { Button } from '@/components/ui/button'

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

/** 床を崩し、同時に bot を落とす */
const OpenRender = () => {
  /** bot と共有する EventTarget */
  const [eventTarget] = useState(() => new EventTarget())
  const { drop } = useBoxBotActionDispatcher(eventTarget)
  /** 穴が開いているか */
  const [isOpen, setIsOpen] = useState(false)

  /** 床を崩し、bot を落とす */
  const open = () => {
    setIsOpen(true)
    void drop()
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <Button
        className="absolute left-0 top-0 z-10"
        onClick={open}
        type="button"
        variant="outline"
      >
        落とす
      </Button>
      <BoxBot canvasHeight={640} eventTarget={eventTarget} mode="3d">
        <StoryComponent count={3} isOpen={isOpen} />
      </BoxBot>
    </div>
  )
}

export const Open: Story = {
  args: { count: 3 },
  render: () => <OpenRender />,
}
