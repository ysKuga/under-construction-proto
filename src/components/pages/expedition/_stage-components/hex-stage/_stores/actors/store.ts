import { createStore } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

import { HexCell } from '../../_lib/hex'

import { ActorsState, ActorsStore } from './types'

/** actorId を除いた map を返す */
const omitActor = <T extends Partial<Record<Actor['id'], unknown>>>(
  map: T,
  actorId: Actor['id'],
): T =>
  Object.fromEntries(Object.entries(map).filter(([id]) => id !== actorId)) as T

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
    currentActions: {},
    despawnActor: (actorId) => {
      set((state) => ({
        actors: omitActor(state.actors, actorId),
        currentActions: omitActor(state.currentActions, actorId),
        eventTargets: omitActor(state.eventTargets, actorId),
      }))
    },
    eventTargets: Object.fromEntries(
      Object.keys(initialActors).map((id) => [id, new EventTarget()]),
    ),
    moveActor: (actorId, target, options) => {
      set((state) => ({
        actors: { ...state.actors, [actorId]: target },
        moveKinds: { ...state.moveKinds, [actorId]: options?.kind ?? 'move' },
      }))
    },
    moveKinds: {},
    setCurrentAction: (actorId, action) => {
      set((state) => ({
        currentActions: action
          ? { ...state.currentActions, [actorId]: action }
          : omitActor(state.currentActions, actorId),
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
