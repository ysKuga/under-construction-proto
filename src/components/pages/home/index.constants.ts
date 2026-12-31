/** bot の頭・胴のクリックのイベント名 */
export const BOT_CLICK = 'Home-bot-click'
/** bot のクリックの行き先。跳ねるか無視するかは `useHome` が決める */
export const CLICK_ACTION_MAP = { body: BOT_CLICK, head: BOT_CLICK }
/** 穴へ落ちるまでに必要な、bot のクリックの回数 */
export const CLICKS_TO_DROP = 3
/** 最後のクリックから穴が開くまでの間（ms）。bot のジャンプ（0.55 秒）の着地に合わせる */
export const OPEN_DELAY_MS = 550
