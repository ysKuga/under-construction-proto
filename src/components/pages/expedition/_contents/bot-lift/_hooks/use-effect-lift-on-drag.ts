import { useEffect } from 'react'

import { PLAYER_ACTOR_ID } from '@/components/pages/expedition/_stage-components/hex-stage/constants'
import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'
import { useActorElementsStoreApi } from '@/components/pages/expedition/_stage-components/hex-stage/_stores/actor-elements'

import { useExpeditionEventDispatcher } from '../../../_events'
import { renderActorShadow } from '../../../_lib/render-actor-shadow'
import { usePlayDrop } from '../../../_performances/drop'

/** 持ち上げとみなす高さ（px、拡縮前）。これより小さい動きはクリックとして扱う */
const LIFT_THRESHOLD_PX = 4

/** つかんでいる間の状態 */
type Grip = {
  /** 動かす要素（bot の本体） */
  body: HTMLElement
  /** 持ち上げている高さ（px、拡縮前） */
  height: number
  /** 持ち上げを許可されたか */
  isAllowed: boolean
  /** 持ち上げたか（`LIFT_THRESHOLD_PX` を超えて動かした） */
  isLifted: boolean
  /** 持ち上げられる高さの上限（頭が画面の上端に着く高さ） */
  maxHeight: number
  /** つかんだポインタ */
  pointerId: number
  /** 画面上の拡縮 */
  scale: number
  /** 床に落ちる影の要素 */
  shadow: HTMLElement
  /** つかんだ時のポインタの y 座標 */
  startY: number
}

/** 持ち上げの後に起きるクリックを、マスのクリックとして扱わせない */
const suppressNextClick = (): void => {
  /** クリックを止める */
  const stopClick = (event: Event) => event.stopPropagation()

  window.addEventListener('click', stopClick, { capture: true })
  // クリックは pointerup の直後に起きる。起きない場合もあるため、次のタスクで外す
  setTimeout(() => {
    window.removeEventListener('click', stopClick, { capture: true })
  })
}

/**
 * bot を上へドラッグすると持ち上げ、離すと落とす
 *
 * - つかめるかは `Expedition-lift-bot` の listener が決める
 * - 床の傾きのため、bot の胴体を押してもマスが反応する。bot の要素でなく window で受け、画面上の位置で判定する
 * - 位置・影は DOM へ直接書く（再レンダリングしない）
 */
export const useEffectLiftOnDrag = (): void => {
  const actorElementsStoreApi = useActorElementsStoreApi()
  const expeditionEventDispatcher = useExpeditionEventDispatcher()
  const hexStageHandleRef = useHexStageHandleRef()
  const playDrop = usePlayDrop()

  // ポインタの操作を購読し、bot の持ち上げ・落下へ反映する
  useEffect(() => {
    /** つかんでいる間の状態（つかんでいなければ `undefined`） */
    let grip: Grip | undefined
    /** 購読をまとめて解除するための controller */
    const controller = new AbortController()
    const { signal } = controller

    /** bot を押したらつかみ、持ち上げてよいかを尋ねる */
    const handlePointerDown = async (event: PointerEvent) => {
      const { anchor, body, shadow } =
        actorElementsStoreApi.getState().elements[PLAYER_ACTOR_ID] ?? {}
      /** 新しくつかめる操作か（まだつかんでおらず、主のポインタの主ボタン） */
      const isGrippable = !grip && event.isPrimary && event.button === 0

      // つかめる操作でない: 何もしない
      if (!isGrippable) return
      if (!anchor || !body || !shadow) return

      const { bottom, height, left, right, top } =
        anchor.getBoundingClientRect()
      /** 床（actor の位置決めの要素の親）。重なるパネル等の操作と見分ける */
      const floor = body.parentElement?.parentElement
      /** bot を押したか */
      const isOnBot =
        event.clientX >= left &&
        event.clientX <= right &&
        event.clientY >= top &&
        event.clientY <= bottom &&
        !!floor?.contains(event.target as Node)

      // bot 以外を押した: 何もしない
      if (!isOnBot) return

      // ドラッグでの文字の選択を防ぐ（クリックは起きる）
      event.preventDefault()

      /** 画面上の拡縮 */
      const scale = height / anchor.offsetHeight
      /** 今回つかんだ状態 */
      const newGrip: Grip = {
        body,
        height: 0,
        isAllowed: false,
        isLifted: false,
        maxHeight: Math.max(0, top / scale),
        pointerId: event.pointerId,
        scale,
        shadow,
        startY: event.clientY,
      }
      grip = newGrip

      newGrip.isAllowed =
        await expeditionEventDispatcher['Expedition-lift-bot'](undefined)
    }

    /** 持ち上げた高さを bot の位置と影へ反映する */
    const handlePointerMove = (event: PointerEvent) => {
      /** つかんだポインタの、許可された操作か */
      const isLifting = grip?.isAllowed && grip.pointerId === event.pointerId

      // つかんでいない: 何もしない
      if (!grip || !isLifting) return

      const { body, maxHeight, scale, shadow, startY } = grip
      grip.height = Math.min(
        Math.max(0, (startY - event.clientY) / scale),
        maxHeight,
      )

      /** 今回の動きで持ち上げが始まったか */
      const isLiftStarted = !grip.isLifted && grip.height > LIFT_THRESHOLD_PX

      // 持ち上げが始まった: 表示領域の上を開ける
      if (isLiftStarted) {
        grip.isLifted = true
        hexStageHandleRef.current?.setTopOpen(true)
      }

      // 持ち上げている: bot を動かし、影を高さに合わせる
      if (grip.isLifted) {
        body.style.transform = `translateY(${-grip.height}px)`
        renderActorShadow(shadow, grip.height)
      }
    }

    /** 離したら、その高さから落とす */
    const handlePointerEnd = (event: PointerEvent) => {
      // 別のポインタ: 何もしない
      if (grip?.pointerId !== event.pointerId) return

      const { body, height, isLifted } = grip
      grip = undefined

      // 持ち上げていない: クリックに任せる
      if (!isLifted) return

      suppressNextClick()

      // 床まで下ろしてから離した: 落とさずに元へ戻す
      if (height === 0) {
        body.style.transform = ''
        hexStageHandleRef.current?.setTopOpen(false)

        return
      }

      playDrop(PLAYER_ACTOR_ID, { height })
    }

    /** 持ち上げの最中のスクロールを止める */
    const handleTouchMove = (event: TouchEvent) => {
      // 持ち上げの最中: ページのスクロールを止める
      if (grip?.isAllowed) event.preventDefault()
    }

    window.addEventListener('pointerdown', handlePointerDown, { signal })
    window.addEventListener('pointermove', handlePointerMove, { signal })
    window.addEventListener('pointerup', handlePointerEnd, { signal })
    window.addEventListener('pointercancel', handlePointerEnd, { signal })
    window.addEventListener('touchmove', handleTouchMove, {
      passive: false,
      signal,
    })

    return () => controller.abort()
  }, [
    actorElementsStoreApi,
    expeditionEventDispatcher,
    hexStageHandleRef,
    playDrop,
  ])
}
