'use client'

import { createPortal } from 'react-dom'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/utils/cn'

import { BOT_SIZE } from '../../../../constants'

import { useNextStage } from './index.hooks'

/**
 * ゴール後の bot のクリックで、次のステージへ進む確認ダイアログを出す
 *
 * - ゴール後はマスが非対話でクリックを発行しないため、bot に重ねた透明なボタンで受ける
 *   - 床の 3D 空間の外（オーバーレイコンテナ）へ注入し、床にクリックを奪われないようにする
 * - Esc は `useKeyLayer` の層で閉じる。ダイアログ自身の Esc の処理は止める
 */
export const NextStage = () => {
  const {
    closeConfirmation,
    handleBotClick,
    handleConfirmClick,
    isConfirming,
    overlayContainer,
  } = useNextStage()

  return (
    <>
      {overlayContainer &&
        createPortal(
          <button
            aria-label="次のステージへ進む"
            className="pointer-events-auto absolute left-0 top-0"
            onClick={handleBotClick}
            style={{ height: BOT_SIZE, width: BOT_SIZE }}
            type="button"
          />,
          overlayContainer,
        )}
      <Dialog onOpenChange={closeConfirmation} open={isConfirming}>
        <DialogContent
          className={cn(
            // sm 未満: 画面の左右に 16px 以上空ける
            'w-[calc(100%-2rem)]',
            // sm 以上: 幅の上限
            'sm:max-w-[425px]',
          )}
          onEscapeKeyDown={(event) => event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>次のステージへ進みますか？</DialogTitle>
            <DialogDescription>
              別の盤面で、位置・EN・アイテムが最初の状態から始まります。
            </DialogDescription>
          </DialogHeader>
          {/* sm 未満は縦に並ぶため、押し間違えないよう隙間を空ける */}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button onClick={closeConfirmation} variant="outline">
              キャンセル
            </Button>
            <Button onClick={handleConfirmClick}>次へ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
