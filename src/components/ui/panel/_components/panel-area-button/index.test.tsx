import { fireEvent, render, screen, within } from '@testing-library/react'
import { Binoculars, Settings } from 'lucide-react'

import { Panel, PanelArea, PanelAreaButton, PanelsStoreProvider } from '../..'

vi.unmock('zustand')

describe('PanelAreaButton', () => {
  it('アイコンの列へ並び、押しても開いているパネルを閉じない', () => {
    /** クリックの通知 */
    const handleClick = vi.fn<() => void>()

    render(
      <PanelsStoreProvider>
        <div data-testid="area">
          <PanelArea />
        </div>
        <Panel icon={Settings} id="settings" label="設定">
          中身
        </Panel>
        <PanelAreaButton
          icon={Binoculars}
          label="見回す"
          onClick={handleClick}
          pressed
        />
      </PanelsStoreProvider>,
    )

    /** パネルの呼び出しボタン */
    const panelButton = screen.getByRole('button', { name: '設定' })
    /** 対象のボタン（列の中から探す） */
    const button = within(screen.getByTestId('area')).getByRole('button', {
      name: '見回す',
    })

    fireEvent.click(panelButton)
    fireEvent.click(button)

    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(handleClick).toHaveBeenCalledTimes(1)
    expect(panelButton).toHaveAttribute('aria-expanded', 'true')
  })
})
