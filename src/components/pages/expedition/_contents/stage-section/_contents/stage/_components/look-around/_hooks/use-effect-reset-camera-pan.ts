import { useEffect } from 'react'

import { useHexStageHandleRef } from '@/components/pages/expedition/_stage-components/hex-stage/_contexts/hex-stage-handle'

import { UseLookAroundReturn } from '../index.types'

/**
 * 見回しを終えたら、視点を bot へ戻す
 *
 * @param isLooking 見回し中か
 */
export const useEffectResetCameraPan = (
  isLooking: UseLookAroundReturn['isLooking'],
): void => {
  const hexStageHandleRef = useHexStageHandleRef()

  useEffect(() => {
    // 見回し中でない: 視点を bot へ戻す
    if (!isLooking) hexStageHandleRef.current?.resetCameraPan()
  }, [hexStageHandleRef, isLooking])
}
