/** `useResetChoice` の戻り値 */
export type UseResetChoiceReturn = {
  /** 確認ダイアログを閉じる */
  closeConfirmation: () => void
  /** 確認ダイアログの「リセット」のクリック時。閉じてからリセットを要求する */
  handleConfirmClick: () => void
  /** 確認ダイアログが開いているか */
  isConfirming: boolean
}
