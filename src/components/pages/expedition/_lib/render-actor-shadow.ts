/** 影が出始める高さ（px、拡縮前） */
const SHADOW_START_HEIGHT_PX = 200

/**
 * actor の影を、床からの高さに応じた大きさ・濃さにする
 *
 * - 床に近いほど大きく濃い。`SHADOW_START_HEIGHT_PX` 以上では見えない
 * - 高さ 0 で、止まっている時の影になる
 *
 * @param shadow 影の要素
 * @param height 床からの高さ（px、拡縮前）
 */
export const renderActorShadow = (
  shadow: HTMLElement,
  height: number,
): void => {
  /** 床への近さ（0: 影が出始める高さ以上、1: 床） */
  const closeness = `${Math.max(0, 1 - height / SHADOW_START_HEIGHT_PX)}`

  shadow.style.scale = closeness
  shadow.style.opacity = closeness
}
