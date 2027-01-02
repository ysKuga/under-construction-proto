/** `useNextStage` の戻り値 */
export type UseNextStageReturn = {
  /** 確認ダイアログを閉じる */
  closeConfirmation: () => void
  /** bot のクリック時。確認ダイアログを開く */
  handleBotClick: () => void
  /** 確認ダイアログの「次へ」のクリック時。閉じてから次のステージへ進む */
  handleConfirmClick: () => void
  /** 確認ダイアログが開いているか */
  isConfirming: boolean
  /** ボタンの注入先（bot に追従するオーバーレイコンテナ）。bot をクリックできない時は `undefined` */
  overlayContainer: HTMLDivElement | undefined
}
