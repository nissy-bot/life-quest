import test from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { createElement } from 'react'

test('one human and three CPUs reach results through the React controls', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://test.local/' })
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    localStorage: dom.window.localStorage,
  })
  dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  dom.window.HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
  const { createRoot } = await import('react-dom/client')
  const { default: App } = await import('../src/App')
  const { useGameStore, readSave } = await import('../src/store/useGameStore')
  const original = setTimeout
  const wait = () => new Promise((resolve) => original(resolve, 1))
  // Keep the turn scheduler intact while shortening visual animation delays.
  globalThis.setTimeout = ((fn: Function, _ms: number, ...args: unknown[]) =>
    original(fn, 1, ...args)) as typeof setTimeout
  const root = createRoot(document.getElementById('root')!)
  const button = (name: string) =>
    [...document.querySelectorAll('button')].find(
      (b) => b.textContent === name && !b.disabled,
    )
  try {
    root.render(createElement(App))
    for (let i = 0; i < 100 && !button('ゲームをはじめる'); i++) await wait()
    button('ゲームをはじめる')!.click()
    for (let i = 0; i < 100 && !button('この設定ではじめる'); i++) await wait()
    button('この設定ではじめる')!.click()
    let complete = false
    for (let i = 0; i < 5000; i++) {
      await wait()
      const game = useGameStore.getState().game
      if (!game) continue
      if (game.phase === 'over') {
        await wait()
        assert.ok(document.querySelector('dialog[aria-label="最終結果"]'))
        assert.ok(game.players.every((p) => p.rank > 0))
        complete = true
        break
      }
      if (game.players[game.active].cpu) continue
      if (game.phase === 'ready') button('ルーレットを回す')?.click()
      if (game.phase === 'event') button(game.notice!.choices[0])?.click()
    }
    assert.ok(complete)
    assert.equal(readSave()?.phase, 'over')
  } finally {
    root.unmount()
    globalThis.setTimeout = original
    dom.window.close()
  }
})
