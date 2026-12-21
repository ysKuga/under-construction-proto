import { Meta, StoryObj } from '@storybook/nextjs-vite'

import { GameClockPreview } from './_components/game-clock-preview'
import { TimelinePreview as StoryComponent } from './_components/timeline-preview'
import { TimelineStorePreview } from './_components/timeline-store-preview'
import { Intent } from './types'

/** 予備動作・実行・事後の 3 段階を持つ攻撃の企図 */
const attack = (id: string, execution: number): Intent => ({
  actorId: id,
  id,
  phases: [
    { duration: 5, phase: 'pre-action' },
    { duration: execution, phase: 'execution' },
    { duration: 5, phase: 'resolution' },
  ],
})

const meta: Meta<typeof StoryComponent> = {
  component: StoryComponent,
}

export default meta
type Story = StoryObj<typeof StoryComponent>

/** a（実行 20）・b（実行 30）を時刻 0 に同時に企図する */
export const Default: Story = {
  args: {
    intents: [attack('a', 20), attack('b', 30)],
  },
}

/** ゲーム内の時計。進行速度の切替で時刻の進みが変わる */
export const GameClock: Story = {
  render: () => <GameClockPreview />,
}

/** タイムラインの store。追加した企図が時計の時刻で段階を進める */
export const TimelineStore: Story = {
  render: () => <TimelineStorePreview />,
}
