import type { LifeEvent } from '../types/game'
export const gains: LifeEvent[] = [
  { name: '趣味の作品が大ヒット！', amount: 300 },
  { name: '臨時ボーナスを獲得！', amount: 200 },
  { name: 'コンテストで入賞！', amount: 150 },
]
export const losses: LifeEvent[] = [
  { name: '家電を買い替えた', amount: -150 },
  { name: '車の修理代を支払う', amount: -200 },
  { name: '旅行を楽しんだ', amount: -120 },
]
export const risks: LifeEvent[] = [
  { name: '投資が大成功！', amount: 1600 },
  { name: '投資で大損失…', amount: -1300 },
]
