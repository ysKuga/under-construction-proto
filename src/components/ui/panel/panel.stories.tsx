import { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Binoculars, Bug, ListChecks, Settings } from 'lucide-react'
import { useState } from 'react'

import {
  PanelArea,
  PanelAreaButton,
  PanelsStoreProvider,
  Panel as StoryComponent,
} from '.'

const meta: Meta<typeof StoryComponent> = {
  component: StoryComponent,
  decorators: [
    (Story) => (
      <PanelsStoreProvider>
        <div className="p-4">
          <PanelArea />
          <Story />
        </div>
      </PanelsStoreProvider>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof StoryComponent>

export const Default: Story = {
  args: {
    children: <input aria-label="tilt" defaultValue={30} type="range" />,
    icon: Settings,
    id: 'settings',
    label: '設定',
  },
}

/** 押すたびにオン・オフが切り替わるボタン */
const ToggleButton = () => {
  /** 押された状態か */
  const [pressed, setPressed] = useState(false)

  return (
    <PanelAreaButton
      icon={Binoculars}
      label="見回す"
      onClick={() => setPressed(!pressed)}
      pressed={pressed}
    />
  )
}

/** パネルを持たないボタンを列へ並べる */
export const WithButton: Story = {
  args: Default.args,
  render: (args) => (
    <>
      <StoryComponent {...args} />
      <ToggleButton />
    </>
  ),
}

/** 大きさの違うパネルを重ねる。デバッグは画面の高さを超え、中身がスクロールする */
export const Stacked: Story = {
  render: () => (
    <>
      <StoryComponent icon={Settings} id="settings" label="設定">
        <input aria-label="tilt" defaultValue={30} type="range" />
      </StoryComponent>
      <StoryComponent icon={ListChecks} id="choice" label="選択肢">
        <div className="flex flex-wrap gap-2">
          {['実行', '中継点', 'キャンセル'].map((label) => (
            <button
              className="rounded border border-gray-300 px-3 py-1 text-sm"
              key={label}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </StoryComponent>
      <StoryComponent icon={Bug} id="debug" label="デバッグ">
        {Array.from({ length: 40 }, (_, index) => (
          <p key={index}>デバッグ要素 {index + 1}</p>
        ))}
      </StoryComponent>
    </>
  ),
}
