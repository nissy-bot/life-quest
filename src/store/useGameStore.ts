import { create } from 'zustand'
import { board, labels } from '../data/board'
import { jobs, homes } from '../data/jobs'
import { gains, losses, risks } from '../data/events'
import type { Game, Player, Setup, Notice } from '../types/game'
export const colors = ['#ed715d', '#518bc7', '#e4af35', '#58a67d']
export const defaults: Setup[] = colors.map((color, i) => ({
  color,
  cpu: i > 0,
  name: i ? 'CPU ' + i : 'プレイヤー 1',
}))
export const CHILD_BONUS = 300
export const total = (p: Player) =>
  p.cash +
  (p.house?.value ?? 0) +
  p.children * CHILD_BONUS -
  Math.round(p.debt * 1.2)
export function pay(p: Player, delta: number) {
  p.cash += delta
  if (p.cash < 0) {
    const loan = Math.ceil(-p.cash / 100) * 100
    p.cash += loan
    p.debt += loan
  }
}
export function initial(config: Setup[]): Game {
  return {
    players: config.map((p) => ({
      ...p,
      pos: 0,
      cash: 500,
      debt: 0,
      job: null,
      house: null,
      married: false,
      children: 0,
      rank: 0,
      college: false,
      next: null,
    })),
    round: 1,
    active: 0,
    phase: 'ready',
    roll: 0,
    remaining: 0,
    notice: null,
    log: [
      {
        round: 1,
        text: 'ゲームスタート！ 全員がスタート地点に集合しました。',
        color: '#72905f',
      },
    ],
  }
}
const record = (g: Game, text: string) => {
  g.log.unshift({ round: g.round, text, color: g.players[g.active].color })
  g.log = g.log.slice(0, 80)
}
const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]
function notice(
  g: Game,
  title: string,
  body: string,
  amount?: number,
  action: Notice['action'] = 'end',
  choices = ['次へ'],
) {
  g.phase = 'event'
  g.notice = { title, body, amount, action, choices }
  g.remaining = 0
}
export function step(g: Game) {
  if (g.phase !== 'move') return
  const p = g.players[g.active],
    n = p.next ?? board[p.pos].next[0]
  p.pos = n
  p.next = null
  g.remaining--
  const k = board[n].kind
  if (k === 'salary' && p.job) {
    pay(p, p.job.salary)
    record(g, p.name + ' に給料 ＋' + p.job.salary + '万円')
  }
  if (k === 'fork') {
    const early = p.pos === 4
    notice(
      g,
      'ルートを選択',
      early
        ? '進学して専門職を目指すか、すぐに就職するか選びましょう。'
        : '次の人生の道を選びましょう。',
      undefined,
      'branch',
      early
        ? ['大学ルート（学費400万円）', 'ビジネスルート（就職）']
        : ['堅実コース', '一攫千金コース'],
    )
    return
  }
  if (k === 'job') {
    const options = p.college ? jobs.slice(2) : jobs.slice(0, 2)
    notice(
      g,
      '就職のチャンス',
      '給料日ごとに受け取る年収が決まります。',
      undefined,
      'job',
      options.map((j) => j.name + '・年収' + j.salary + '万円'),
    )
    return
  }
  if (k === 'house') {
    notice(
      g,
      'マイホーム購入',
      'ゴール時に物件を売却して精算します。',
      undefined,
      'house',
      [
        ...homes.map(
          (h) => h.name + ' ' + h.price + '万円（売却 ' + h.value + '万）',
        ),
        '今回は購入しない',
      ],
    )
    return
  }
  if (k === 'marry') {
    p.married = true
    pay(p, 300)
    record(g, p.name + ' が結婚！ ご祝儀 ＋300万円')
    notice(g, '結婚おめでとう！', '家族や友人からご祝儀が届きました。', 300)
    return
  }
  if (k === 'goal') {
    p.rank = g.players.filter((p) => p.rank).length + 1
    const bonus = [1000, 500, 300, 100][p.rank - 1]
    pay(p, bonus)
    record(g, p.name + ' が' + p.rank + '着でゴール！')
    notice(g, 'ゴール！', p.rank + '着のゴールボーナスを獲得しました。', bonus)
    return
  }
  if (g.remaining > 0) return
  if (k === 'gain' || k === 'loss' || k === 'risk') {
    const e = pick(k === 'gain' ? gains : k === 'loss' ? losses : risks)
    pay(p, e.amount)
    record(
      g,
      p.name +
        '：' +
        e.name +
        ' ' +
        (e.amount > 0 ? '＋' : '') +
        e.amount +
        '万円',
    )
    notice(g, e.name, labels[k] + 'マスに到着しました。', e.amount)
  } else if (k === 'child') {
    p.children++
    record(g, p.name + ' に子どもが誕生！')
    notice(
      g,
      '家族が増えました！',
      'ゴール時に子ども1人につき300万円を受け取れます。',
    )
  } else
    notice(
      g,
      '給料日',
      p.job
        ? p.job.name + ' の給料を受け取りました。'
        : '就職すると給料を受け取れます。',
      p.job?.salary,
    )
}
export function choose(g: Game, i: number) {
  const e = g.notice,
    p = g.players[g.active]
  if (!e || g.phase !== 'event' || !e.choices[i]) return
  if (e.action === 'branch') {
    p.next = board[p.pos].next[i]
    if (p.pos === 4 && i === 0) {
      p.college = true
      pay(p, -400)
    }
  }
  if (e.action === 'job') p.job = jobs[(p.college ? 2 : 0) + i]
  if (e.action === 'house' && i < homes.length) {
    p.house = homes[i]
    pay(p, -p.house.price)
  }
  if (e.action !== 'end') record(g, p.name + '：' + e.choices[i])
  g.notice = null
  if (g.players.every((p) => p.rank)) {
    g.phase = 'over'
    return
  }
  do {
    g.active = (g.active + 1) % g.players.length
    if (!g.active) g.round++
  } while (g.players[g.active].rank)
  g.phase = 'ready'
}
const KEY = 'lifequest.game.v1'
export function readSave(): Game | null {
  try {
    const g = JSON.parse(localStorage.getItem(KEY) || 'null')
    return g &&
      Array.isArray(g.players) &&
      g.players.length >= 2 &&
      g.players.length <= 4 &&
      g.players.every((p: Player) => board[p.pos]) &&
      ['ready', 'spin', 'move', 'event', 'over'].includes(g.phase)
      ? g
      : null
  } catch {
    return null
  }
}
export const useGameStore = create<{
  game: Game | null
  put: (g: Game | null) => void
  advance: (action: 'roll' | 'stop' | 'step' | 'choose', arg?: number) => void
}>((set, get) => ({
  game: null,
  put(game) {
    if (game)
      try {
        localStorage.setItem(KEY, JSON.stringify(game))
      } catch {}
    set({ game })
  },
  advance(action, arg = 0) {
    const prev = get().game
    if (!prev) return
    const g = structuredClone(prev)
    if (action === 'roll' && g.phase === 'ready') {
      g.roll = 1 + Math.floor(Math.random() * 10)
      g.remaining = g.roll
      g.phase = 'spin'
      record(
        g,
        g.players[g.active].name +
          ' がルーレットを回しました（' +
          g.roll +
          '）',
      )
    } else if (action === 'stop' && g.phase === 'spin') g.phase = 'move'
    else if (action === 'step') step(g)
    else if (action === 'choose') choose(g, arg)
    else return
    get().put(g)
  },
}))
