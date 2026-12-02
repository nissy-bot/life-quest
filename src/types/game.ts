export type Kind =
  | 'start'
  | 'gain'
  | 'loss'
  | 'salary'
  | 'fork'
  | 'job'
  | 'marry'
  | 'house'
  | 'goal'
  | 'risk'
  | 'child'
export interface Tile {
  id: number
  x: number
  y: number
  kind: Kind
  next: number[]
}
export interface Setup {
  name: string
  cpu: boolean
  color: string
}
export interface Job {
  name: string
  salary: number
}
export interface House {
  name: string
  price: number
  value: number
}
export interface Player extends Setup {
  pos: number
  cash: number
  debt: number
  job: Job | null
  house: House | null
  married: boolean
  children: number
  rank: number
  college: boolean
  next: number | null
}
export interface Notice {
  title: string
  body: string
  amount?: number
  choices: string[]
  action: 'end' | 'branch' | 'job' | 'house'
}
export interface Game {
  players: Player[]
  active: number
  round: number
  phase: 'ready' | 'spin' | 'move' | 'event' | 'over'
  roll: number
  remaining: number
  notice: Notice | null
  log: { round: number; text: string; color: string }[]
}
export interface LifeEvent {
  name: string
  amount: number
}
