/**
 * actor を床から指定の高さへ持ち上げる
 *
 * - `Actor` が CSS 変数 `--actor-height` から、本体の位置と影の大きさ・濃さを決める
 * - 本体と影の両方から読めるよう、両者の親（位置決めの要素）へ書く
 *
 * @param body 本体を包む要素
 * @param height 床からの高さ（px、拡縮前）
 */
export const setActorHeight = (body: HTMLElement, height: number): void => {
  body.parentElement?.style.setProperty('--actor-height', `${height}`)
}
