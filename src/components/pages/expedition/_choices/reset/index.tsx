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

import { useResetChoice } from './index.hooks'

/**
 * 「リセット」の選択肢の登録と、確認ダイアログ
 *
 * - Esc は `useKeyLayer` の層で閉じる。ダイアログ自身の Esc の処理は止める
 */
export const ResetChoice = () => {
  const { closeConfirmation, handleConfirmClick, isConfirming } =
    useResetChoice()

  return (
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
          <DialogTitle>リセットしますか？</DialogTitle>
          <DialogDescription>
            位置・EN・アイテムが最初の状態に戻ります。
          </DialogDescription>
        </DialogHeader>
        {/* sm 未満は縦に並ぶため、押し間違えないよう隙間を空ける */}
        <DialogFooter className="gap-2 sm:gap-0">
          <Button onClick={closeConfirmation} variant="outline">
            キャンセル
          </Button>
          <Button onClick={handleConfirmClick} variant="destructive">
            リセット
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
