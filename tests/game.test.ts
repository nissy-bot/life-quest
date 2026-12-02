import { test } from 'node:test'
import assert from 'node:assert/strict'
import { board } from '../src/data/board'
import {
  initial,
  defaults,
  step,
  choose,
  pay,
  total,
} from '../src/store/useGameStore'
import { jobs, homes } from '../src/data/jobs'
test('48 connected tiles and two traversable forks', () => {
  assert.equal(board.length, 48)
  assert.equal(board.filter((t) => t.next.length === 2).length, 2)
  const seen = new Set<number>()
  function visit(id: number, ancestors: number[]) {
    assert.ok(!ancestors.includes(id))
    seen.add(id)
    if (!board[id].next.length) assert.equal(board[id].kind, 'goal')
    board[id].next.forEach((n) => visit(n, [...ancestors, id]))
  }
  visit(0, [])
  assert.equal(seen.size, 48)
})
test('both branch choices survive a save and stop at the selected job', () => {
  for (const branch of [0, 1]) {
    const g = initial(defaults)
    g.phase = 'move'
    g.remaining = 10
    g.players[0].pos = 3
    step(g)
    assert.equal(g.notice?.action, 'branch')
    assert.equal(g.remaining, 0)
    choose(g, branch)
    const resumed = JSON.parse(JSON.stringify(g))
    resumed.active = 0
    resumed.phase = 'move'
    resumed.remaining = 10
    while (resumed.phase === 'move') step(resumed)
    assert.equal(resumed.notice?.action, 'job')
    choose(resumed, 1)
    assert.equal(
      resumed.players[0].job.salary,
      jobs[branch === 0 ? 3 : 1].salary,
    )
  }
})
test('salary is paid once in transit, mandatory stops discard remaining steps', () => {
  const g = initial(defaults)
  const p = g.players[0]
  p.job = jobs[0]
  p.pos = board.find((t) => t.x === 7 && t.y === 7)!.id
  g.phase = 'move'
  g.remaining = 9
  step(g)
  assert.equal(p.cash, 750)
  assert.equal(g.phase, 'move')
  step(g)
  step(g)
  assert.equal(p.married, true)
  assert.equal(g.remaining, 0)
  assert.equal(p.cash, 1050)
})
test('loans round up to 100 and settle with interest and assets', () => {
  const p = initial(defaults).players[0]
  pay(p, -655)
  assert.equal(p.cash, 45)
  assert.equal(p.debt, 200)
  p.house = homes[1]
  p.children = 2
  assert.equal(total(p), 45 + 1800 + 600 - 240)
})
test('goal bonuses and skipping finished players', () => {
  const g = initial(defaults)
  const prev = board.find((t) => t.next.includes(board.length - 1))!
  for (let i = 0; i < 4; i++) {
    const p = g.players[i]
    p.pos = prev.id
    g.phase = 'move'
    g.remaining = 10
    step(g)
    assert.equal(p.cash, 500 + [1000, 500, 300, 100][i])
    assert.equal(p.rank, i + 1)
    choose(g, 0)
  }
  assert.equal(g.phase, 'over')
})
