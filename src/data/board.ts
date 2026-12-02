import type { Kind, Tile } from '../types/game'
export const board: Tile[] = []
function tile(x: number, y: number, kind?: Kind) {
  const id = board.length
  board.push({
    id,
    x,
    y,
    next: [],
    kind:
      kind ??
      (['gain', 'gain', 'loss', 'gain', 'salary', 'loss'] as Kind[])[id % 6],
  })
  return id
}
function path(from: number, points: [number, number, Kind?][]) {
  for (const [x, y, kind] of points) {
    const n = tile(x, y, kind)
    board[from].next.push(n)
    from = n
  }
  return from
}
const first = path(tile(0, 8, 'start'), [
  [1, 8],
  [1, 7],
  [2, 7],
  [3, 7, 'fork'],
])
const uni = path(first, [
  [3, 6],
  [3, 5],
  [3, 4],
  [4, 4],
  [5, 4],
  [6, 4],
  [6, 5, 'job'],
  [6, 6, 'salary'],
])
const biz = path(first, [
  [4, 7, 'job'],
  [5, 7, 'salary'],
])
const merge = path(uni, [[6, 7, 'gain']])
board[biz].next.push(merge)
const mid = path(merge, [
  [7, 7],
  [8, 7, 'salary'],
  [9, 7],
  [10, 7, 'marry'],
  [11, 7],
  [11, 6],
  [11, 5, 'child'],
  [10, 5],
  [9, 5, 'salary'],
  [9, 4],
  [9, 3, 'fork'],
])
const safe = path(mid, [
  [8, 3, 'gain'],
  [7, 3, 'salary'],
  [7, 2, 'gain'],
  [7, 1, 'loss'],
  [8, 1, 'gain'],
  [9, 1, 'salary'],
  [10, 1, 'gain'],
])
const risk = path(mid, [
  [10, 3, 'risk'],
  [11, 3, 'risk'],
  [11, 2, 'risk'],
])
const house = path(safe, [[11, 1, 'house']])
board[risk].next.push(house)
path(house, [
  [12, 1],
  [13, 1, 'child'],
  [14, 1],
  [14, 2, 'salary'],
  [14, 3],
  [14, 4],
  [14, 5, 'gain'],
  [14, 6],
  [13, 6, 'salary'],
  [12, 6, 'goal'],
])
export const labels: Record<Kind, string> = {
  start: 'スタート',
  gain: 'プラス',
  loss: 'マイナス',
  salary: '給料日',
  fork: '分岐',
  job: '就職',
  marry: '結婚',
  house: 'マイホーム',
  goal: 'ゴール',
  risk: '運試し',
  child: '子ども',
}
