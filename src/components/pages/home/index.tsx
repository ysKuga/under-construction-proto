'use client'

import { BoxBot } from '@/components/samples/figure/box-bot'

import { FootRings } from './_components/foot-rings'
import { CLICK_ACTION_MAP } from './index.constants'
import { useHome } from './index.hooks'

/**
 * Home — トップページ
 */
const Home = () => {
  const { eventTarget, isOpen, ringCount } = useHome()

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-8 bg-white">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
        Under Construction Proto
      </h1>
      {/* canvasHeight: 最大ズームイン時に頭が Canvas 上端で見切れないよう縦の可動域を足す。
          fov 側で補正するため bot の見かけの大きさは不変(#108) */}
      <BoxBot
        canvasHeight={640}
        clickActionMap={CLICK_ACTION_MAP}
        eventTarget={eventTarget}
        mode="3d"
      >
        <FootRings count={ringCount} isOpen={isOpen} />
      </BoxBot>
    </div>
  )
}

export default Home
