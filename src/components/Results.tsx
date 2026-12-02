import { Trophy } from 'lucide-react'
import { total, CHILD_BONUS } from '../store/useGameStore'
import type { Game } from '../types/game'
import { Modal } from './Modal'
import { Pawn } from './Art'
export function Results({
  g,
  home,
  replay,
}: {
  g: Game
  home: () => void
  replay: () => void
}) {
  const sorted = [...g.players].sort((a, b) => total(b) - total(a))
  return (
    <Modal title="最終結果">
      <div className="winner">
        <Trophy />
        {sorted.filter(p => total(p) === total(sorted[0])).map(p => p.name).join('・')} が優勝！
      </div>
      {sorted.map((p) => (
        <div key={p.color} className="result-row">
          <div>
            <b>{sorted.findIndex((a) => total(a) === total(p)) + 1}位</b>
            <Pawn color={p.color} size={24} />
            <b>{p.name}</b>
            <strong>{total(p).toLocaleString()} 万円</strong>
          </div>
          <p>
            現金 {p.cash}万 ＋ 住宅 {p.house?.value ?? 0}万 ＋ 子ども{' '}
            {p.children * CHILD_BONUS}万 − 返済 {Math.round(p.debt * 1.2)}万
          </p>
        </div>
      ))}
      <div className="dialog-actions">
        <button className="secondary" onClick={home}>
          タイトルへ戻る
        </button>
        <button className="primary" onClick={replay}>
          もう1回遊ぶ
        </button>
      </div>
    </Modal>
  )
}
