import { useEffect, useRef } from 'react'
import { Disc3, Play, RotateCw } from 'lucide-react'
import type { Game } from '../types/game'
const colors = [
  '#f0a095',
  '#f4cd7c',
  '#a1cdb2',
  '#92c5d9',
  '#b6a9d4',
  '#f0a095',
  '#f4cd7c',
  '#a1cdb2',
  '#92c5d9',
  '#b6a9d4',
]
const pt = (angle: number, r: number) =>
  [
    100 + Math.sin((angle * Math.PI) / 180) * r,
    100 - Math.cos((angle * Math.PI) / 180) * r,
  ].join(',')
export function Wheel({
  g,
  run,
  resume,
}: {
  g: Game | null
  run: () => void
  resume: boolean
}) {
  const wheel = useRef<SVGGElement>(null),
    ang = useRef(0)
  useEffect(() => {
    if (g?.phase === 'spin' && wheel.current) {
      const dest = (360 - (g.roll - 1) * 36) % 360
      ang.current += 1080 + ((dest - (ang.current % 360) + 360) % 360)
      wheel.current.style.transform = 'rotate(' + ang.current + 'deg)'
    }
  }, [g?.phase, g?.roll])
  const idle = !g || (g.phase === 'ready' && !g.players[g.active].cpu)
  return (
    <section className="panel wheel-card">
      <div className="panel-head">
        <h2>
          <Disc3 />
          ルーレット
        </h2>
        <small className="pixel">1 – 10</small>
      </div>
      <div className="wheel-area">
        <i className="twinkle s1">✦</i>
        <i className="twinkle s2">✧</i>
        <i className="twinkle s3">✦</i>
        <i className="twinkle s4">✧</i>
        <svg viewBox="0 0 200 200" aria-label="1から10のルーレット">
          <circle cx="100" cy="105" r="88" fill="#394235" />
          <circle
            cx="100"
            cy="100"
            r="89"
            fill="#fff4d2"
            stroke="#333e37"
            strokeWidth="3"
          />
          <g ref={wheel} className="wheel-rotate">
            {colors.map((c, i) => (
              <g key={i}>
                <path
                  d={`M100,100 L${pt(i * 36 - 18, 82)} A82,82 0 0 1 ${pt(i * 36 + 18, 82)}z`}
                  fill={c}
                  stroke="#485047"
                  strokeWidth="1.4"
                />
                <g transform={`rotate(${i * 36} 100 100)`}>
                  <text
                    x="100"
                    y="45"
                    textAnchor="middle"
                    className="wheel-num"
                  >
                    {i + 1}
                  </text>
                </g>
              </g>
            ))}
          </g>
          <circle cx="100" cy="102" r="18" fill="#283731" />
          <circle
            cx="100"
            cy="98"
            r="18"
            fill="#fff4ce"
            stroke="#394438"
            strokeWidth="3"
          />
          <circle
            cx="100"
            cy="98"
            r="8"
            fill="#f5c164"
            stroke="#545342"
            strokeWidth="2"
          />
          <path
            d="M87 5h26l-13 25z"
            fill="#ed735f"
            stroke="#353e37"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <button className="primary roll" onClick={run} disabled={!idle}>
        {!g ? <Play fill="currentColor" /> : <RotateCw />}
        {!g
          ? resume
            ? 'つづきから'
            : 'ゲームをはじめる'
          : g.phase === 'spin'
            ? '回転中…'
            : g.phase === 'move'
              ? g.roll + ' マス進む'
              : g.players[g.active].cpu
                ? 'CPU のターン'
                : g.phase === 'event'
                  ? 'イベント中'
                  : 'ルーレットを回す'}
      </button>
    </section>
  )
}
