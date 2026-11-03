import { buildDailyQuiz } from './questions'
import type { Question } from './questions'

export const DAILY_EPOCH = '2026-11-01' // Daily #1
export const DAILY_QUESTIONS = 5
const KEY = 'mybusiness-trivia-daily'
const DAY_MS = 86_400_000

/** Small, fast seeded PRNG. Same seed, same sequence, on every device. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** FNV-1a string hash to a 32-bit seed. */
export function hashString(input: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** YYYY-MM-DD in UTC. */
export function utcDateString(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

function dayIndex(dateStr: string) {
  return Math.floor(Date.parse(`${dateStr}T00:00:00Z`) / DAY_MS)
}

/** Daily #N, with 2026-11-01 as #1. */
export function dailyNumber(dateStr: string): number {
  return dayIndex(dateStr) - dayIndex(DAILY_EPOCH) + 1
}

export function previousDay(dateStr: string): string {
  return utcDateString(new Date(Date.parse(`${dateStr}T00:00:00Z`) - DAY_MS))
}

/** Milliseconds until the next UTC midnight. */
export function msUntilReset(now: Date = new Date()): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  return next - now.getTime()
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

/** The same questions, in the same order, with the same option order, for everyone on this date. */
export function buildDaily(dateStr: string): Question[] {
  return buildDailyQuiz(mulberry32(hashString(`mybusiness-trivia-daily:${dateStr}`)), DAILY_QUESTIONS)
}

export type DailyRecord = {
  score: number
  correct: number
  total: number
  bestStreak: number
  results: boolean[]
  /** True if the player left mid-quiz and the attempt was forfeited. */
  forfeited?: boolean
}

type DailyStore = Record<string, DailyRecord>

function readStore(): DailyStore {
  if (typeof window === 'undefined') return {}
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? '{}')
    return parsed && typeof parsed === 'object' ? (parsed as DailyStore) : {}
  } catch {
    return {}
  }
}

export function readDaily(dateStr: string): DailyRecord | undefined {
  return readStore()[dateStr]
}

export function writeDaily(dateStr: string, record: DailyRecord) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...readStore(), [dateStr]: record }))
  } catch {
    // Storage may be blocked; the game still works for this session.
  }
}

/** Consecutive days played, counting back from `dateStr`. */
export function dailyStreak(dateStr: string): number {
  const store = readStore()
  let day = dateStr
  let count = 0
  while (store[day]) {
    count++
    day = previousDay(day)
  }
  return count
}

export function shareText(dateStr: string, record: DailyRecord): string {
  const grid = Array.from({ length: record.total }, (_, i) => (record.results[i] ? '🟩' : '🟥')).join('')
  return `myBusiness Trivia Daily #${dailyNumber(dateStr)} ${dateStr} ${record.correct}/${record.total} ${grid}`
}
