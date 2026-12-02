import { useId } from 'react'
export function Pawn({ color, size = 36 }: { color: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 26"
      shapeRendering="crispEdges"
    >
      <ellipse cx="12" cy="23" rx="10" ry="2" fill="#263744" opacity=".15" />
      <path
        d="M9 1h6v2h3v3h1v6h-3v3h2v3h3v5h-2v2H5v-2H3v-5h3v-3h2v-3H5V6h1V3h3z"
        fill="#293442"
      />
      <path d="M9 4h6v2h2v5h-3v5h2v3h3v3H5v-3h3v-3h2v-5H7V6h2z" fill={color} />
      <path d="M9 5h4v2H9zm-2 14h3v2H7z" fill="#fff" opacity=".7" />
      <path d="M12 12h4v2h-4zm1 8h6v2h-6z" fill="#202833" opacity=".23" />
    </svg>
  )
}
const tree = [
  '.....oo.....',
  '....occo....',
  '...occggo...',
  '..occgggdo..',
  '.occcgggddo.',
  'occcgggddddo',
  '..occgggdo..',
  '.occggggddo.',
  'occggggddddo',
  'ooggdddddgoo',
  '..oootttoo..',
  '.....oto....',
  '.....ooo....',
]
const pine = [
  '.....oo.....',
  '.....ggo....',
  '....gcggo...',
  '...gccggdo..',
  '..gccggdddo.',
  '....ccgdo...',
  '...gccggdo..',
  '..gccggdddo.',
  '.gccggdddddo',
  '...gcccddo..',
  '..gcccggddo.',
  '.gggggdddddo',
  '...oottoo...',
  '....otto....',
  '....oooo....',
]
const mountain = [
  '........o........',
  '.......oso.......',
  '......oswso......',
  '.....oswwsso.....',
  '....oswwwwsso....',
  '...oswsswswsso...',
  '...ossbbbsbbbo...',
  '..osbbbbsbbbdbo..',
  '.osbbbsbsbbbddbo.',
  'osbbbbbsbbbbdddbo',
  'ooobbbbbbbdddbooo',
  '...ooooooooooo...',
]
const house = [
  '......ooo......',
  '.....orrro.....',
  '....orhhrro....',
  '...orhhhrrro...',
  '..orhhrrrrrro..',
  '.orhrrrrrrrrro.',
  'orrrrrrrrrrrrro',
  'oooyyyyyyyyoooo',
  '..oyywwyttyyo..',
  '..oyywwyttyyo..',
  '..oyyyyyttyyo..',
  '..ooooooooooo..',
]
const castle = [
  '..o......o......o..',
  '.oro....oro....oro.',
  'orrro..orrro..orrro',
  'ooyoo..ooyoo..ooyoo',
  '.oyo....oyo....oyo.',
  '.oyowowowyowowowyo.',
  '.oyyyyyyyyyyyyyyyo.',
  '.oyyoyyyyyyyyoyyyo.',
  '.oyyoyyoooyyyoyyyo.',
  '.oyyyyoaaayoyyyyyo.',
  '.oyyyyoaaayoyyyyyo.',
  'ooooooooooooooooooo',
]
const palette: Record<string, string> = {
  o: '#3c6250',
  c: '#a8d773',
  g: '#72b267',
  d: '#488759',
  t: '#ac8b57',
  s: '#a7b5af',
  w: '#f7f6db',
  b: '#99a899',
  r: '#d87352',
  h: '#f5a35d',
  y: '#f8d99e',
  a: '#6f665b',
}
function sprite(lines: string[]) {
  return lines.flatMap((row, y) =>
    [...row].map((c, x) =>
      c === '.' ? null : (
        <rect
          key={x + ',' + y}
          x={x}
          y={y}
          width="1.02"
          height="1.02"
          fill={palette[c]}
        />
      ),
    ),
  )
}
export function Scenery() {
  const id = useId().replace(/:/g, '')
  const ids = ['tree', 'pine', 'mountain', 'house', 'castle'].map((n) => id + n)
  const use = (n: number, x: number, y: number, s: number, key?: string) => (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse
        cx="6"
        cy={n === 1 ? 13 : 11}
        rx="7"
        ry="2"
        fill="#658f5b"
        opacity=".25"
      />
      <use href={'#' + ids[n]} />
    </g>
  )
  const woods = (x: number, y: number, count: number) =>
    Array.from({ length: count }, (_, i) =>
      use(
        i % 3 === 0 ? 0 : 1,
        x + (i % 4) * 17 + Math.floor(i / 4) * 4,
        y + Math.floor(i / 4) * 18 - (i % 2) * 5,
        1.9,
        'w' + i,
      ),
    )
  const river =
    'M-42 72 H80 L116 108 H163 L198 143 V170 L229 201 V263 L252 286 V331 L285 364 H326 L370 408 V480'
  return (
    <g shapeRendering="crispEdges">
      <defs>
        {[tree, pine, mountain, house, castle].map((a, i) => (
          <g id={ids[i]} key={i}>
            {sprite(a)}
          </g>
        ))}
        <pattern
          id={id + 'field'}
          width="50"
          height="44"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M8 12h3v3H8zm25 14h4v2h-4zm-3-3h2v3h-2z"
            fill="#90b877"
            opacity=".7"
          />
          <path d="M19 38h4v2h-4z" fill="#d9e7a8" />
        </pattern>
      </defs>
      <rect width="800" height="450" fill="#b7d99a" />
      <path
        d="M0 152h104l42 42v58l-41 41H0zM390 182h57l50 50h116l32 32v36H433l-43-43zM588 357h75l23 23h114v70H548v-53zM220 0h160v60l-56 45H222l-40-33z"
        fill="#a7cd8d"
      />
      <rect width="800" height="450" fill={'url(#' + id + 'field)'} />
      <path d={river} stroke="#89b880" strokeWidth="65" fill="none" />
      <path d={river} stroke="#d8deb0" strokeWidth="56" fill="none" />
      <path d={river} stroke="#70b5c1" strokeWidth="48" fill="none" />
      <path d={river} stroke="#95ced1" strokeWidth="37" fill="none" />
      {Array.from({ length: 46 }, (_, i) => (
        <path
          key={i}
          d={`M${(i * 127) % 800} ${(i * 89) % 450}h3v-3h2v3h4v2h-9z`}
          fill="#71a56a"
          opacity=".65"
        />
      ))}
      {[
        [-2, 71],
        [33, 73],
        [64, 81],
        [104, 103],
        [158, 111],
        [198, 158],
        [224, 218],
        [221, 249],
        [251, 302],
        [272, 351],
        [302, 368],
        [350, 394],
        [369, 435],
      ].map(([x, y]) => (
        <path
          key={x}
          d={`M${x} ${y}h12v-2h8m-13 6h8`}
          stroke="#d5ece0"
          strokeWidth="2"
          fill="none"
        />
      ))}
      {use(2, 35, 12, 3.4)}
      {use(2, 85, -8, 4.7)}
      {use(2, 144, 16, 3.0)}
      {use(2, 205, 0, 3.7)}
      {woods(14, 121, 7)}
      {woods(50, 158, 6)}
      {woods(239, 76, 4)}
      {woods(426, 166, 6)}
      {woods(627, 175, 6)}
      {woods(27, 268, 5)}
      {woods(512, 368, 7)}
      {woods(677, 375, 8)}
      {woods(756, 61, 4)}
      {use(3, 216, 225, 2.7)}
      {use(3, 249, 242, 2.2)}
      {use(3, 585, 107, 2.7)}
      {use(3, 620, 121, 2.3)}
      {use(4, 567, 238, 3.1)}
      {[
        [97, 233],
        [279, 164],
        [373, 318],
        [700, 77],
        [435, 399],
        [141, 378],
        [653, 351],
        [22, 285],
        [543, 185],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 4v6m9-4v6" stroke="#73954e" strokeWidth="2" />
          <path
            d="M-3 1h3v-3h2v3h3v3H2v2H0V4h-3zm10 4h3V2h2v3h3v2h-3v3h-2V7H7z"
            fill="#fff0ad"
          />
        </g>
      ))}
    </g>
  )
}
