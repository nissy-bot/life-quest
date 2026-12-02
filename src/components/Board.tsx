import { useState } from 'react'
import {
  Map,
  Maximize,
  LocateFixed,
  Plus,
  Minus,
  GitFork,
  Coins,
  Octagon,
  Flag,
} from 'lucide-react'
import { board, labels } from '../data/board'
import type { Game, Kind, Setup } from '../types/game'
import { Pawn, Scenery } from './Art'
const fills: Record<Kind, string> = {
  start: '#fff6c6',
  gain: '#82c4e0',
  loss: '#f89786',
  salary: '#f6cc6a',
  fork: '#8bc69f',
  job: '#b8a2d8',
  marry: '#b8a2d8',
  house: '#b8a2d8',
  goal: '#ffe093',
  risk: '#f89786',
  child: '#82c4e0',
}
const X = (x: number) => 58 + 46 * x,
  Y = (y: number) => 36 + 43 * y
function Sign({
  x,
  y,
  text,
  goal = false,
}: {
  x: number
  y: number
  text: string
  goal?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-3" y="0" width="6" height="16" fill="#735f40" />
      <rect
        x="-28"
        y="-13"
        width="56"
        height="19"
        rx="2"
        fill={goal ? '#f7c557' : '#fff3c5'}
        stroke="#394339"
        strokeWidth="2.5"
      />
      <text
        y=".5"
        textAnchor="middle"
        fontFamily="Pixel,monospace"
        fontSize="8"
        fill="#394339"
      >
        {text}
      </text>
    </g>
  )
}
export function Board({
  game,
  players,
}: {
  game: Game | null
  players: Setup[]
}) {
  const [focus, setFocus] = useState(!!game),
    [zoom, setZoom] = useState(1)
  const p = game?.players[game.active],
    t = board[p?.pos ?? 0]
  const z = focus ? zoom * 1.55 : zoom,
    w = 770 / z,
    h = 445 / z
  const view = [
    Math.max(0, Math.min(770 - w, X(t.x) - w / 2)),
    Math.max(0, Math.min(445 - h, Y(t.y) - h / 2)),
    w,
    h,
  ].join(' ')
  return (
    <section className="panel map-panel">
      <div className="panel-head">
        <h2>
          <Map />
          ライフマップ
        </h2>
        <span className="soft-tag">全 {board.length} マス</span>
        <button
          className="small-btn ml-auto"
          onClick={() => {
            setFocus(!focus)
            setZoom(1)
          }}
        >
          {focus ? <Maximize /> : <LocateFixed />}
          {focus ? '全体表示' : '現在地'}
        </button>
      </div>
      <div className="mapframe">
        <svg
          className="board-svg"
          viewBox={view}
          aria-label="分岐、街、山、川がある48マスのライフマップ"
          role="img"
        >
          <Scenery />
          {board.flatMap((t) =>
            t.next.map((n) => (
              <path
                key={t.id + '-' + n}
                d={`M${X(t.x)} ${Y(t.y)} L${X(board[n].x)} ${Y(board[n].y)}`}
                stroke="#887c55"
                strokeWidth="20"
              />
            )),
          )}
          {board.flatMap((t) =>
            t.next.map((n) => (
              <path
                key={t.id + '-' + n}
                d={`M${X(t.x)} ${Y(t.y)} L${X(board[n].x)} ${Y(board[n].y)}`}
                stroke="#f6e1ae"
                strokeWidth="15"
              />
            )),
          )}
          {board.map((t) => {
            const Icon =
              t.kind === 'salary'
                ? Coins
                : t.kind === 'fork'
                  ? GitFork
                  : ['job', 'marry', 'house'].includes(t.kind)
                    ? Octagon
                    : t.kind === 'goal' || t.kind === 'start'
                      ? Flag
                      : t.kind === 'gain' || t.kind === 'child'
                        ? Plus
                        : Minus
            return (
              <g key={t.id} transform={`translate(${X(t.x)} ${Y(t.y)})`}>
                <title>
                  {t.id + 1}・{labels[t.kind]}
                </title>
                <rect
                  x="-17"
                  y="-14"
                  width="34"
                  height="34"
                  rx="4"
                  fill="#656d59"
                />
                <rect
                  x="-17"
                  y="-17"
                  width="34"
                  height="33"
                  rx="4"
                  stroke="#4c5b53"
                  strokeWidth="2.6"
                  fill={fills[t.kind]}
                />
                <path
                  d="M-13 8v-20h24"
                  fill="none"
                  stroke="#fff"
                  opacity=".5"
                  strokeWidth="2.5"
                />
                <Icon
                  x="-8"
                  y="-9"
                  width="16"
                  height="16"
                  strokeWidth="3"
                  color={
                    t.kind === 'gain'
                      ? '#397c9b'
                      : t.kind === 'loss'
                        ? '#a54439'
                        : '#5c574d'
                  }
                />
              </g>
            )
          })}
          {[
            [251, 181, '大学ルート'],
            [277, 367, 'ビジネスルート'],
            [446, 51, '堅実コース'],
            [544, 196, '一攫千金コース'],
          ].map(([x, y, text]) => (
            <g key={text} transform={`translate(${x} ${y})`}>
              <rect
                x={-String(text).length * 5.5 - 5}
                y="-10"
                width={String(text).length * 11 + 10}
                height="16"
                rx="3"
                fill="#f5f0d5"
                stroke="#798a68"
                strokeWidth="1"
              />
              <text
                textAnchor="middle"
                y="2"
                fill="#46553e"
                fontSize="10"
                fontWeight="800"
              >
                {text}
              </text>
            </g>
          ))}
          <Sign x={X(0)} y={Y(8) - 40} text="START" />
          <Sign x={X(12)} y={Y(6) - 29} text="GOAL" goal />
          {players.map((p, i) => {
            const pos = board[game?.players[i]?.pos ?? 0]
            return (
              <g
                key={i}
                className="moving-pawn"
                style={{
                  transform: `translate(${X(pos.x) - 20 + (i % 2) * 14}px,${Y(pos.y) - 28 + Math.floor(i / 2) * 12}px)`,
                }}
              >
                <Pawn color={p.color} size={26} />
              </g>
            )
          })}
        </svg>
        <div className="zoom">
          <button
            aria-label="縮小"
            disabled={zoom <= 1}
            onClick={() => setZoom(Math.max(1, zoom - 0.3))}
          >
            <Minus />
          </button>
          <button
            aria-label="拡大"
            disabled={zoom >= 2.2}
            onClick={() => setZoom(Math.min(2.2, zoom + 0.3))}
          >
            <Plus />
          </button>
        </div>
      </div>
      <div className="legend">
        {(['gain', 'loss', 'salary', 'job', 'fork'] as Kind[]).map((k, i) => (
          <span key={k}>
            <i style={{ background: fills[k] }}>
              {['+', '−', '¥', '◆', '⑂'][i]}
            </i>
            {['プラス', 'マイナス', '給料日', 'ストップ', '分岐'][i]}
          </span>
        ))}
      </div>
    </section>
  )
}
