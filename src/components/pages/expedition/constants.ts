import { cn } from '@/utils/cn'

/** グリッド形状 */
export const GRID = { cols: 5, rows: 5 } as const

/** 六角形の外接円半径 (px) */
export const HEX_SIZE = 40

/** bot(box-bot-01)の一辺 px */
export const BOT_SIZE = 56

/** 床の傾き(rotateX, deg)の初期値 */
export const INITIAL_TILT_DEG = 55

/**
 * 値調整スライダーの label のクラス
 *
 * - label は親の幅を使い切り、見出し | バー | 値 の列を全 label で同じ幅に揃える
 * - `md` 未満: 上の段に見出し・値、下の段にバー（バーを枠の幅に合わせる）
 * - `md` 以上: 1 要素 1 行（見出し 10em | バー 160px | 値）
 * - デバッグパネルの調整スライダー（EN・歩行モーション）で共用する
 */
export const SLIDER_LABEL_CLASS_NAME = cn(
  // 共通: 親の幅を使い切る grid
  'grid w-full items-center gap-x-2',
  // md 未満: 上の段に見出し | 値
  'grid-cols-[minmax(0,1fr)_auto]',
  // md 以上: 1 行に見出し 10em | バー 160px | 値
  'md:grid-cols-[10em_160px_auto]',
  // md 未満のバー: 下の段で 2 列をまたぎ、枠の幅に合わせる
  '[&>input]:col-span-2 [&>input]:row-start-2',
  // md 以上のバー: 1 行目の 2 列目へ戻す
  'md:[&>input]:col-span-1 md:[&>input]:col-start-2 md:[&>input]:row-start-1',
)

/** EN スポットでの 1 回の補給あたりの所要時間（ms。issue #297） */
export const ENERGY_SPOT_CHARGE_INTERVAL_MS = 300

/** EN スポットでの補給の完了（「補給完了！」）を表示し続ける時間（ms。issue #297） */
export const ENERGY_SPOT_CHARGED_NOTICE_MS = 1500

/** 移動の企図の識別子の接頭辞（タイムラインの記録から移動の企図を見分ける。issue #435） */
export const MOVE_INTENT_ID_PREFIX = 'move-'
