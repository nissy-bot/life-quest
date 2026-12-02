import { useState } from 'react'
import { Check, Play } from 'lucide-react'
import type { Setup as Config } from '../types/game'
import { colors, defaults } from '../store/useGameStore'
import { Pawn } from './Art'
import { Modal } from './Modal'
export function Setup({
  current,
  close,
  save,
  hasSave,
}: {
  current: Config[]
  close: () => void
  save: (ps: Config[]) => void
  hasSave: boolean
}) {
  const [list, setList] = useState(current.map((p) => ({ ...p }))),
    [count, setCount] = useState(current.length)
  function edit(i: number, patch: Partial<Config>) {
    setList((old) => old.map((p, j) => (i === j ? { ...p, ...patch } : p)))
  }
  return (
    <Modal title="プレイヤー設定" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save(
            list
              .slice(0, count)
              .map((p, i) => ({
                ...p,
                name: p.name.trim() || defaults[i].name,
              })),
          )
        }}
      >
        <div className="count">
          <b>プレイ人数</b>
          {[2, 3, 4].map((n) => (
            <button
              type="button"
              className={n === count ? 'selected' : ''}
              key={n}
              onClick={() => {
                setCount(n)
                setList((old) => [
                  ...old,
                  ...defaults
                    .slice(old.length, n)
                    .map((p, i) => ({
                      ...p,
                      color: colors.filter(
                        (c) => !old.some((a) => a.color === c),
                      )[i],
                    })),
                ])
              }}
            >
              {n} 人
            </button>
          ))}
        </div>
        {list.slice(0, count).map((p, i) => (
          <div className="setup-row" key={i}>
            <Pawn color={p.color} />
            <input
              aria-label={'プレイヤー' + (i + 1) + 'の名前'}
              maxLength={14}
              value={p.name}
              onChange={(e) => edit(i, { name: e.target.value })}
            />
            <select
              aria-label={'プレイヤー' + (i + 1) + 'の操作'}
              value={p.cpu ? 'cpu' : 'human'}
              onChange={(e) => edit(i, { cpu: e.target.value === 'cpu' })}
            >
              <option value="human">人間</option>
              <option value="cpu">CPU</option>
            </select>
            <div className="swatches">
              {colors.map((c, n) => (
                <button
                  aria-label={['赤', '青', '黄', '緑'][n]}
                  aria-pressed={p.color === c}
                  style={{ background: c }}
                  type="button"
                  key={c}
                  onClick={() =>
                    setList((old) =>
                      old.map((a, j) =>
                        j === i
                          ? { ...a, color: c }
                          : a.color === c
                            ? { ...a, color: p.color }
                            : a,
                      ),
                    )
                  }
                >
                  {p.color === c && <Check size={12} />}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="note">
          初期所持金は全員500万円です。
          {hasSave && '開始すると中断データを上書きします。'}
        </p>
        <button type="submit" className="primary">
          <Play size={16} fill="currentColor" />
          この設定ではじめる
        </button>
      </form>
    </Modal>
  )
}
