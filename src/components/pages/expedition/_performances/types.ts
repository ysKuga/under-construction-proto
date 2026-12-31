/**
 * actor の演出 1 件
 *
 * - 時間の進行・操作の制限は仕組み（`playPerformance`）が持つ。演出は経過時間から見た目を決めるのみ
 */
export type ActorPerformance = {
  /** 所要時間（ゲーム内の ms） */
  durationMs: number
  /** 終わった時の見た目にする（落下は元へ戻し、上昇は画面の上へ置いたままにする） */
  finish: (elements: PerformanceElements) => void
  /** 識別子。同じ識別子の演出は、ステージのリセットまで 1 回だけ行う */
  id: string
  /** 経過時間（0〜`durationMs`）の見た目にする */
  render: (elapsedMs: number, elements: PerformanceElements) => void
}

/** 演出で動かす・測る DOM */
export type PerformanceElements = {
  /** actor の位置を測る要素（演出で動かさない。カメラ・吹き出しが追う） */
  anchor: HTMLElement
  /** actor の本体を包む要素（床からの高さは `setActorHeight` で変え、伸び縮みは直接書く） */
  body: HTMLElement
}
