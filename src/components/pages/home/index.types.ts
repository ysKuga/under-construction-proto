/** `useHome` の戻り値 */
export type UseHomeReturn = {
  /** bot と共有する EventTarget */
  eventTarget: EventTarget
  /** 足元の穴が開いているか */
  isOpen: boolean
  /** 足元の輪の数（bot をクリックした回数） */
  ringCount: number
}
