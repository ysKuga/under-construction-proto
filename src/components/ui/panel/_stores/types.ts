import { StoreApi } from 'zustand/vanilla'

/** 開いているパネル 1 つ */
export type OpenPanel = {
  /** パネルの識別子 */
  id: string
  /** ピン留め中か（外側のクリック・Esc で閉じない） */
  pinned: boolean
}

/** 開いているパネルの並びを保持する store */
export type PanelsState = {
  /** アイコンとパネルを入れる要素（`PanelArea`）。マウント前は null */
  areaElement: HTMLElement | null
  /**
   * パネルを閉じる。ピン留めも外れる
   *
   * @param id 閉じるパネルの識別子
   */
  close: (id: OpenPanel['id']) => void
  /** ピン留めしていないパネルのうち、最前面の 1 つを閉じる */
  closeTopUnpinned: () => void
  /** ピン留めしていないパネルを全て閉じる */
  closeUnpinned: () => void
  /** 開いているパネル（末尾が最前面） */
  panels: OpenPanel[]
  /**
   * 開いているパネルを最前面へ出す。閉じていれば何もしない
   *
   * @param id 最前面へ出すパネルの識別子
   */
  raise: (id: OpenPanel['id']) => void
  /**
   * アイコンとパネルを入れる要素を登録する
   *
   * @param areaElement 登録する要素。外す時は null
   */
  setAreaElement: (areaElement: HTMLElement | null) => void
  /**
   * パネルを最前面へ表示する。閉じていれば開く
   *
   * @param id 表示するパネルの識別子
   */
  show: (id: OpenPanel['id']) => void
  /**
   * 最前面なら閉じ、それ以外なら最前面へ表示する
   *
   * @param id 切り替えるパネルの識別子
   */
  toggle: (id: OpenPanel['id']) => void
  /**
   * ピン留め ⇔ 解除を切り替える。閉じていれば何もしない
   *
   * @param id 切り替えるパネルの識別子
   */
  togglePin: (id: OpenPanel['id']) => void
}

/** 開いているパネルの並びの store */
export type PanelsStore = StoreApi<PanelsState>
