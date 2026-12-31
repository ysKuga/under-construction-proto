/**
 * actor が画面の上端のすぐ外へ出るまでの距離（px、拡縮前）を測る
 *
 * @param anchor actor の位置を測る要素
 */
export const getDistanceToWindowTop = (anchor: HTMLElement): number => {
  const { bottom, height } = anchor.getBoundingClientRect()

  // 画面上の拡縮を除く
  return bottom / (height / anchor.offsetHeight)
}
