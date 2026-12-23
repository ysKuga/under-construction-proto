import { match } from 'ts-pattern'
import { createStore } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

import { HexCell } from '../../_lib/hex'

import { ActorsState, ActorsStore } from './types'

/** actorId → DOM の map へ el を登録する(`el=null` なら登録解除) */
const registerElement = (
  elements: Partial<Record<Actor['id'], HTMLDivElement>>,
  actorId: Actor['id'],
  el: HTMLDivElement | null,
): Partial<Record<Actor['id'], HTMLDivElement>> => {
  if (el !== null) return { ...elements, [actorId]: el }

  return Object.fromEntries(
    Object.entries(elements).filter(([id]) => id !== actorId),
  )
}

/** actorId を除いた map を返す */
const omitActor = <T>(
  map: Record<Actor['id'], T>,
  actorId: Actor['id'],
): Record<Actor['id'], T> =>
  Object.fromEntries(Object.entries(map).filter(([id]) => id !== actorId))

/**
 * actor 位置 store を生成する
 *
 * @param initialActors 初期配置する actor 一覧(actorId → セル)
 */
export const createActorsStore = (
  initialActors: Record<Actor['id'], HexCell>,
): ActorsStore =>
  createStore<ActorsState>((set) => ({
    actors: initialActors,
    despawnActor: (actorId) => {
      set((state) => ({
        actors: omitActor(state.actors, actorId),
        eventTargets: omitActor(state.eventTargets, actorId),
        moving: omitActor(state.moving, actorId),
      }))
    },
    endMove: (actorId) => {
      set((state) => ({ moving: omitActor(state.moving, actorId) }))
    },
    eventTargets: Object.fromEntries(
      Object.keys(initialActors).map((id) => [id, new EventTarget()]),
    ),
    moveActor: (actorId, target, options) => {
      /** 移動種別 */
      const kind = options?.kind ?? 'move'

      set((state) => ({
        actors: { ...state.actors, [actorId]: target },
        moveKinds: { ...state.moveKinds, [actorId]: kind },
        moving: match(kind)
          // 移動: 移動中の項目を付ける
          .with('move', () => ({ ...state.moving, [actorId]: true }))
          // ワープ: 移動の終了を待たないため外す
          .with('warp', () => omitActor(state.moving, actorId))
          .exhaustive(),
      }))
    },
    moveKinds: {},
    moving: {},
    overlayAnchors: {},
    overlayContainers: {},
    registerOverlayAnchor: (actorId, el) => {
      set((state) => ({
        overlayAnchors: registerElement(state.overlayAnchors, actorId, el),
      }))
    },
    registerOverlayContainer: (actorId, el) => {
      set((state) => ({
        overlayContainers: registerElement(
          state.overlayContainers,
          actorId,
          el,
        ),
      }))
    },
    spawnActor: (actorId, cell) => {
      set((state) => ({
        actors: { ...state.actors, [actorId]: cell },
        // 既存 actorId の上書きでは、購読済みの側を切らないよう EventTarget を引き継ぐ
        eventTargets: {
          ...state.eventTargets,
          [actorId]: state.eventTargets[actorId] ?? new EventTarget(),
        },
      }))
    },
  }))
