import { createStore } from 'zustand/vanilla'

import { Actor } from '@/types/theater/actor'

import { HexCell } from '@/components/pages/expedition/_stage-components/hex-stage/_lib/hex'

import { ActorInfo, ActorsState, ActorsStore } from './types'

/** actorId の情報の一部を更新した map を返す（配置されていない actorId では元の map のまま） */
const updateActor = (
  actors: ActorsState['actors'],
  actorId: Actor['id'],
  changes: Partial<ActorInfo>,
): ActorsState['actors'] =>
  actorId in actors
    ? { ...actors, [actorId]: { ...actors[actorId], ...changes } }
    : actors

/**
 * actor の情報の store を生成する
 *
 * @param initialActors 初期配置する actor 一覧(actorId → セル)
 */
export const createActorsStore = (
  initialActors: Record<Actor['id'], HexCell>,
): ActorsStore =>
  createStore<ActorsState>((set) => ({
    actors: Object.fromEntries(
      Object.entries(initialActors).map(([id, cell]) => [
        id,
        { cell, eventTarget: new EventTarget() },
      ]),
    ),
    despawnActor: (actorId) => {
      set((state) => ({
        actors: Object.fromEntries(
          Object.entries(state.actors).filter(([id]) => id !== actorId),
        ),
      }))
    },
    moveActor: (actorId, target, options) => {
      set((state) => ({
        actors: updateActor(state.actors, actorId, {
          cell: target,
          moveKind: options?.kind ?? 'move',
        }),
      }))
    },
    setCurrentAction: (actorId, action) => {
      set((state) => ({
        actors: updateActor(state.actors, actorId, { currentAction: action }),
      }))
    },
    spawnActor: (actorId, cell) => {
      set((state) => ({
        actors: {
          ...state.actors,
          // 既存 actorId では、購読済みの側を切らないよう EventTarget を引き継ぐ
          [actorId]: {
            ...state.actors[actorId],
            cell,
            eventTarget:
              state.actors[actorId]?.eventTarget ?? new EventTarget(),
          },
        },
      }))
    },
  }))
