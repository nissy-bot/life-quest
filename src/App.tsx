import { useEffect, useState } from 'react'
import {
  Volume2,
  VolumeX,
  BookOpen,
  Settings2,
  ScrollText,
  Users,
  Gamepad2,
  Coins,
  Flag,
  Save,
  ChevronDown,
  ChevronUp,
  BriefcaseBusiness,
  House,
  Heart,
  SquareStack,
} from 'lucide-react'
import { useGameStore, defaults, initial, readSave } from './store/useGameStore'
import { Board } from './components/Board'
import { Wheel } from './components/Wheel'
import { Pawn } from './components/Art'
import { Modal } from './components/Modal'
import { Setup } from './components/Setup'
import { Results } from './components/Results'
import { sound, unlock } from './sound'
function Logo() {
  return (
    <svg
      viewBox="0 0 53 45"
      width="54"
      height="47"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="#28372e"
        d="M2 15h4v-4h5V8h13V1h17v4h5v4h5v16h-5v4h-9v9h-6v4H16v-4H9v-4H2z"
      />
      <path fill="#f6c456" d="M26 5h13v4h6v3h3v10h-6v4H32V13h-6z" />
      <path d="M31 8h4v4h-4zm9 6h4v4h-4z" fill="#77502b" />
      <path d="M6 17h5v-4h12v3h6v4h5v14h-5v4H18v-4h-7v-4H6z" fill="#e77f65" />
      <path fill="#ffb68d" d="M7 16h6v-4h10v4h7v5H19v3h-6v-4H7z" />
      <path d="M21 24h6v-4h7v13h-5v4h-8z" fill="#c86450" />
      <path
        d="M16 15h5v4h-5zM9 22h3v4H9zm6 7h3v4h-3zm10 1h3v4h-3zm5-7h3v4h-3z"
        fill="#463e34"
      />
    </svg>
  )
}
function getMute() {
  try {
    return localStorage.getItem('lifequest.mute') === 'true'
  } catch {
    return false
  }
}
export default function App() {
  const { game: g, put, advance } = useGameStore(),
    [save, setSave] = useState(readSave),
    [popup, setPopup] = useState<'' | 'setup' | 'help' | 'menu'>(''),
    [muted, setMuted] = useState(getMute),
    [logs, setLogs] = useState(false),
    [detail, setDetail] = useState<number | null>(null)
  const config = save?.players ?? defaults,
    players = g?.players ?? config,
    active = g?.players[g.active]
  const busy = !!popup || detail !== null
  useEffect(() => {
    if (!g || busy) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const later = (fn: () => void, ms: number) => {
      timer = setTimeout(fn, ms)
    }
    if (g.phase === 'spin') later(() => advance('stop'), 1550)
    if (g.phase === 'move') later(() => advance('step'), 190)
    if (g.phase === 'ready' && active?.cpu) later(() => advance('roll'), 550)
    if (g.phase === 'event' && active?.cpu)
      later(
        () =>
          advance(
            'choose',
            Math.floor(Math.random() * g.notice!.choices.length),
          ),
        950,
      )
    return () => clearTimeout(timer)
  }, [g, active, busy, advance])
  useEffect(() => {
    if (!g) return
    if (g.phase === 'spin') sound('spin', muted)
    if (g.phase === 'move' && g.remaining === g.roll) sound('stop', muted)
    if (g.phase === 'event' && g.notice?.amount)
      sound(g.notice.amount > 0 ? 'gain' : 'loss', muted)
    if (g.phase === 'over') sound('finish', muted)
  }, [g, muted])
  function run() {
    unlock()
    if (!g) {
      if (save && save.phase !== 'over') put(save)
      else setPopup('setup')
    } else advance('roll')
  }
  function title() {
    setSave(readSave())
    put(null)
    setPopup('')
    setDetail(null)
  }
  const cls = g ? 'playing' : 'lobby',
    log = g?.log ?? [
      {
        round: 0,
        text: 'プレイヤーがスタート地点に集合しました。',
        color: '#648b69',
      },
    ]
  return (
    <>
      <header>
        <div className="header-inner">
          <div className="brand">
            <Logo />
            <div>
              <h1>人生ゲーム</h1>
              <small>LIFE QUEST</small>
            </div>
          </div>
          <nav>
            <button
              aria-label={muted ? '効果音をオン' : '効果音をオフ'}
              aria-pressed={!muted}
              onClick={() => {
                unlock()
                setMuted(!muted)
                try {
                  localStorage.setItem('lifequest.mute', String(!muted))
                } catch {}
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
              <span>サウンド{muted ? ' OFF' : ' ON'}</span>
            </button>
            <button aria-label="遊び方" onClick={() => setPopup('help')}>
              <BookOpen />
              <span>遊び方</span>
            </button>
            <button
              onClick={() => setPopup(g ? 'menu' : 'setup')}
              aria-label="ゲーム設定"
            >
              <Settings2 />
            </button>
          </nav>
        </div>
      </header>
      <main>
        <div className="page-title">
          <div className="title-label">
            <span className="small-square" />
            <h2>ゲームボード</h2>
          </div>
          <span className="local">
            <i />
            ローカル対戦
          </span>
        </div>
        <div className="layout">
          <div className="left-col">
            <Board key={cls} game={g} players={players} />
            <section className="panel history">
              <div className="panel-head">
                <h2>
                  <ScrollText />
                  行動ログ
                </h2>
                <button
                  className="text-btn ml-auto"
                  onClick={() => setLogs(!logs)}
                >
                  {logs ? '閉じる' : 'すべて表示'}
                  {logs ? <ChevronUp /> : <ChevronDown />}
                </button>
              </div>
              <div className={'log-list ' + (logs ? 'expanded' : '')}>
                {log.slice(0, logs ? 80 : 3).map((l, i) => (
                  <div key={i} className="log">
                    <small className="log-round">
                      {l.round
                        ? 'T' + String(l.round).padStart(2, '0')
                        : 'START'}
                    </small>
                    <i style={{ background: l.color }} />
                    {l.text}
                  </div>
                ))}
              </div>
            </section>
          </div>
          <aside>
            <div className="turn-bar">
              <Flag size={16} fill="currentColor" />
              <b className="pixel">
                TURN {String(g?.round ?? 1).padStart(2, '0')}
              </b>
              <span>{active ? active.name + ' の番' : 'スタート準備'}</span>
            </div>
            <Wheel g={g} run={run} resume={!!save && save.phase !== 'over'} />
            <section className="panel players">
              <div className="panel-head">
                <h2>
                  <Users />
                  プレイヤー
                </h2>
                <span className="soft-tag">{players.length} 人</span>
              </div>
              {players.map((p, i) => {
                const gp = g?.players[i]
                return (
                  <button
                    key={i}
                    className={
                      'player ' + ((g?.active ?? 0) === i ? 'active' : '')
                    }
                    onClick={() => (g ? setDetail(i) : setPopup('setup'))}
                  >
                    <span
                      className="portrait"
                      style={{ background: p.color + '26' }}
                    >
                      <Pawn color={p.color} size={30} />
                    </span>
                    <div className="player-name">
                      <b>{p.name}</b>
                      <small>
                        {gp?.rank
                          ? gp.rank + '着でゴール'
                          : (gp?.job?.name ?? '未就職')}
                      </small>
                    </div>
                    <div className="player-money">
                      <div className={'role ' + (!p.cpu ? 'human' : '')}>
                        {p.cpu ? 'CPU' : 'YOU'}
                      </div>
                      <div>
                        <Coins />
                        {(gp?.cash ?? 500).toLocaleString()}
                        <small> 万円</small>
                      </div>
                    </div>
                  </button>
                )
              })}
            </section>
          </aside>
        </div>
        <footer>
          <span>
            <Gamepad2 size={16} /> LIFE QUEST
          </span>
          <span>
            <Save size={14} />
            {g ? '自動セーブ中' : 'オートセーブ対応'}
          </span>
        </footer>
      </main>
      {popup === 'setup' && (
        <Setup
          current={config}
          hasSave={!!save && save.phase !== 'over'}
          close={() => setPopup('')}
          save={(ps) => {
            unlock()
            put(initial(ps))
            setPopup('')
          }}
        />
      )}
      {popup === 'help' && (
        <Modal title="遊び方" close={() => setPopup('')}>
          <div className="rules">
            <h3>
              <Gamepad2 />
              ルーレットを回す
            </h3>
            <p>
              2〜4人で順番に1〜10のルーレットを回し、出た数だけ進みます。CPUは自動でプレイします。
            </p>
            <h3>
              <SquareStack />
              マスと分岐
            </h3>
            <p>
              青は収入、赤は支出。黄色の給料日は通過でも給料がもらえます。紫の就職・結婚・住宅購入と緑の分岐では必ずストップします。
            </p>
            <h3>
              <Coins />
              総資産で勝負
            </h3>
            <p>
              先着順に1,000・500・300・100万円を獲得。全員ゴール後、現金、住宅売却額、子ども1人につき300万円を合計し、借金の1.2倍を引いて順位を決定します。不足金は100万円単位で自動借入します。
            </p>
          </div>
          <button className="primary" onClick={() => setPopup('')}>
            わかった
          </button>
        </Modal>
      )}
      {popup === 'menu' && (
        <Modal title="ゲーム設定" close={() => setPopup('')}>
          <p className="note">現在の進行状況は自動で保存されます。</p>
          <button className="primary" onClick={() => setPopup('')}>
            ゲームに戻る
          </button>
          <button className="secondary full" onClick={title}>
            タイトルへ戻る
          </button>
        </Modal>
      )}
      {g?.phase === 'event' && g.notice && !busy && (
        <Modal title={g.notice.title}>
          <p className="event-owner">
            <Pawn color={active!.color} size={26} />
            {active!.name}
          </p>
          <p>{g.notice.body}</p>
          {g.notice.amount !== undefined && (
            <strong
              className={'amount ' + (g.notice.amount < 0 ? 'negative' : '')}
            >
              {g.notice.amount > 0 ? '＋' : ''}
              {g.notice.amount.toLocaleString()}万円
            </strong>
          )}
          <div className="choices">
            {g.notice.choices.map((s, i) => (
              <button
                key={s}
                className={i === 0 ? 'primary' : 'secondary'}
                disabled={active?.cpu}
                onClick={() => advance('choose', i)}
              >
                {s}
              </button>
            ))}
          </div>
          {active?.cpu && <p className="note">CPUが選択しています…</p>}
        </Modal>
      )}
      {g && detail !== null && (
        <Modal
          title={g.players[detail].name + ' の資産'}
          close={() => setDetail(null)}
        >
          <div className="assets">
            {[
              [Coins, '現金', g.players[detail].cash + '万円'],
              [
                BriefcaseBusiness,
                '職業',
                g.players[detail].job?.name ?? '未就職',
              ],
              [House, '住宅', g.players[detail].house?.name ?? '未購入'],
              [
                Heart,
                '家族',
                (g.players[detail].married ? '既婚' : '独身') +
                  '・子ども' +
                  g.players[detail].children +
                  '人',
              ],
              [Coins, '借金', g.players[detail].debt + '万円'],
            ].map(([, a, b]) => (
              <p key={String(a)}>
                {String(a)}
                <b>{String(b)}</b>
              </p>
            ))}
          </div>
        </Modal>
      )}
      {g?.phase === 'over' && (
        <Results
          g={g}
          home={title}
          replay={() => {
            put(initial(g.players))
            setLogs(false)
          }}
        />
      )}
    </>
  )
}
