import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'

import { ItemUsage } from '../_lib/item-usage'
import { ItemInstance } from '../_stores/items/types'

/**
 * イベント名 → payload 型の対応表
 *
 * - key prefix: `Expedition-`
 * - 発行は全て cancelable。listener が `preventDefault()` すると dispatcher の\
 *   戻り値が `false` になり、UI 側は実行を取りやめる（ui-jurisdiction 案 1）
 */
export type ExpeditionEventMap = {
  /**
   * 操作が拒否された（拒否の理由は問わない）
   *
   * - 選択肢パネル・表示中の吹き出しが購読して揺れる。購読がなければ何も起きない
   */
  'Expedition-action-rejected': undefined
  /**
   * player の bot が持ち上がり始めた（`Expedition-lift-bot` の受理後、上へ動かした時に通知する）
   *
   * - 見回す UI が購読して視点を bot へ戻す。購読がなければ何も起きない
   */
  'Expedition-bot-lifted': undefined
  /**
   * 選択肢パネルで選択肢が選ばれた
   *
   * - 選択肢を登録した機能が、自分の id の時のみ処理する（`useChoiceSelectEventListener`）
   */
  'Expedition-choice-select': {
    /** 選ばれた選択肢の識別子 */
    id: string
  }
  /**
   * player の現在セルがクリックされた
   *
   * - 選択肢パネルが購読して開閉する。購読がなければ何も起きない
   */
  'Expedition-current-cell-click': undefined
  /** 提示中の経路に沿って自動移動を開始する */
  'Expedition-execute-path': {
    /** 自動移動する経路 */
    path: HexCell[]
  }
  /**
   * アイテムが使用された（`Expedition-use-item` の受理後に通知する）
   *
   * - 使用方法ごとの効果は、この通知を購読する listener が `usage` で判別して処理する
   */
  'Expedition-item-used': {
    /** 使用されたアイテム（携行からは取り除き済み） */
    item: ItemInstance
    /** 使用方法 */
    usage: ItemUsage
  }
  /**
   * player の bot をつかんで持ち上げる
   *
   * - bot を押した時点で発行する。持ち上げずに離す場合もある
   * - bot が止まっていて操作できる時のみ受理する。それ以外は拒否される
   */
  'Expedition-lift-bot': undefined
  /** 直接移動できないセルのクリックで、そのセルを目標とした経路を提示する */
  'Expedition-propose-path': {
    /** 目標セル */
    cell: HexCell
  }
  /**
   * チェックポイント（開始位置）へリセットする
   *
   * - 停止中（移動中・補給中・演出の最中でない）のみ受理する。それ以外は拒否される
   *   - 受理した後、初期化が済むまでの再度の要求も拒否される
   * - bot が画面の上へ上がった後、盤面ごと初期状態へ戻す（issue #315）。seed は保持されるため盤面は同じ配置
   *   - ゴール後は seed を変え、別の盤面で始める
   */
  'Expedition-reset-to-checkpoint': undefined
  /**
   * player の現在セルの EN スポットを使用し、EN を補給する
   *
   * - 停止中かつ EN が上限未満の場合のみ受理する。それ以外は拒否される
   * - 補給量は「上限までの不足分」と「スポットの残量」の小さい方とし、\
   *   1 回の補給あたり 300 ms の時間を経過させる（中断なし。issue #297）
   */
  'Expedition-use-energy-spot': undefined
  /**
   * 携行中のアイテムを、指定した使用方法で使用する
   *
   * - 使用方法がアイテムに許可されていなければ拒否される（`getItemUsages`）
   */
  'Expedition-use-item': {
    /** 使用する携行アイテムの id */
    itemId: string
    /** 使用方法 */
    usage: ItemUsage
  }
}
