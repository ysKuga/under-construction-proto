import { createStore } from 'zustand/vanilla'

import { ActorElementsState, ActorElementsStore } from './types'

/** actor の表示に使う DOM の store を生成する */
export const createActorElementsStore = (): ActorElementsStore =>
  createStore<ActorElementsState>((set) => ({
    elements: {},
    registerElement: (actorId, kind, el) => {
      set((state) => ({
        elements: {
          ...state.elements,
          [actorId]: { ...state.elements[actorId], [kind]: el ?? undefined },
        },
      }))
    },
  }))
