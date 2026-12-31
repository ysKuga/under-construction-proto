import { connection } from 'next/server'

import Expedition from '@/components/pages/expedition'

/** 盤面生成の seed をランダムに選ぶ */
const createRandomSeed = () => Math.floor(Math.random() * 1_000_000)

/**
 * `/expedition` のページ
 *
 * - アクセスのたびに seed を引き直し、別の盤面にする
 */
const ExpeditionPage = async () => {
  // ビルド時に seed が固定されないよう、リクエストを待ってから引く
  await connection()

  return <Expedition initialSeed={createRandomSeed()} />
}

export default ExpeditionPage
