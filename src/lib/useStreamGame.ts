import { useEffect, useRef, useState } from 'react'
import type { CategoryId } from './categories'
import { createQuestionSource } from './questions'
import type { Question } from './questions'
import { track } from './storage'
import { createTwitchChat } from './twitchChat'
import type { ChatMessage, ChatStatus } from './twitchChat'

export type StreamConfig = {
  /** Normalized Twitch channel. May be empty when running with test bots only. */
  channel: string
  category: CategoryId | 'all'
  rounds: number
  seconds: number
  bots: boolean
}

export type Phase = 'lobby' | 'question' | 'reveal' | 'final'

export type Player = {
  id: string
  name: string
  score: number
  correct: number
  /** Points earned on the most recent question. */
  gain: number
  bot: boolean
}

export type Reveal = {
  counts: number[]
  correctIndex: number
  answered: number
  /** Top 5 by total score, snapshotted at reveal time. */
  board: Player[]
}

export const REVEAL_MS = 4000
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
export const BASE_POINTS = 100
export const MAX_SPEED_BONUS = 100
export const ROUND_OPTIONS = [5, 10, 15, 20]
export const SECONDS_OPTIONS = [15, 20, 30]

const BOT_NAMES = [
  'PixelPanda',
  'QuizWhiz42',
  'NovaKnight',
  'MangoMaster',
  'ByteBandit',
  'LunaTrivia',
  'CaptainCrunch',
  'SleepyOtter',
  'TurboToast',
  'EchoFalcon',
  'NeonNinja',
  'BrainyBeans',
]

/** a-f (any case), optionally with a "!" prefix, or 1-6. Returns the option index. */
export function parseAnswer(text: string): number | null {
  const m = /^!?([a-f1-6])$/.exec(text.trim().toLowerCase())
  if (!m) return null
  const idx = 'abcdef'.indexOf(m[1])
  return idx >= 0 ? idx : Number(m[1]) - 1
}

export function isJoinCommand(text: string): boolean {
  return /^!join\b/i.test(text.trim())
}

export function sortPlayers(players: Player[]): Player[] {
  return [...players].sort((a, b) => b.score - a.score || b.correct - a.correct || a.name.localeCompare(b.name))
}

type Store = {
  players: Map<string, Player>
  answers: Map<string, { choice: number; remaining: number }>
  questions: Question[]
  round: number
  deadline: number
  phase: Phase
  bumpTimer: ReturnType<typeof setTimeout> | null
  lobbyTracked: boolean
}

export function useStreamGame(config: StreamConfig) {
  const { channel, category, rounds, seconds, bots } = config

  const [store] = useState<Store>(() => ({
    players: new Map(),
    answers: new Map(),
    questions: [],
    round: 0,
    deadline: 0,
    phase: 'lobby',
    bumpTimer: null,
    lobbyTracked: false,
  }))
  const [status, setStatus] = useState<ChatStatus | 'demo'>(channel ? 'connecting' : 'demo')
  const [phase, setPhaseState] = useState<Phase>('lobby')
  const [round, setRound] = useState(0)
  const [msLeft, setMsLeft] = useState(seconds * 1000)
  const [reveal, setReveal] = useState<Reveal | null>(null)
  const [, setVersion] = useState(0)

  /** Re-render soon; coalesces bursts of chat messages. */
  function bump() {
    if (store.bumpTimer) return
    store.bumpTimer = setTimeout(() => {
      store.bumpTimer = null
      setVersion((v) => v + 1)
    }, 100)
  }

  function setPhase(next: Phase) {
    store.phase = next
    setPhaseState(next)
  }

  function ensurePlayer(id: string, name: string): Player {
    let p = store.players.get(id)
    if (!p) {
      p = { id, name, score: 0, correct: 0, gain: 0, bot: id.startsWith('bot-') }
      store.players.set(id, p)
    }
    return p
  }

  function onChat(msg: ChatMessage) {
    if (store.phase === 'final' || !msg.userId) return
    const answer = parseAnswer(msg.text)

    if (store.phase === 'question' && answer !== null) {
      if (Date.now() > store.deadline) return // the timer tick has not fired yet
      ensurePlayer(msg.userId, msg.displayName)
      // Only a player's first answer counts.
      if (!store.answers.has(msg.userId)) {
        store.answers.set(msg.userId, { choice: answer, remaining: Math.max(0, store.deadline - Date.now()) })
      }
      bump()
      return
    }

    // Anyone can !join at any time; in the lobby, typing an answer joins too.
    if (isJoinCommand(msg.text) || (store.phase === 'lobby' && answer !== null)) {
      const before = store.players.size
      ensurePlayer(msg.userId, msg.displayName)
      if (store.players.size !== before) bump()
    }
    // Everything else (chatter, non-players, answers outside a question) is ignored.
  }

  function beginQuestion(index: number) {
    store.round = index
    store.answers.clear()
    store.deadline = Date.now() + seconds * 1000
    setRound(index)
    setMsLeft(seconds * 1000)
    setReveal(null)
    setPhase('question')
  }

  function endQuestion() {
    if (store.phase !== 'question') return
    const q = store.questions[store.round]
    const total = seconds * 1000
    const counts = [0, 0, 0, 0]
    store.players.forEach((p) => {
      p.gain = 0
    })
    store.answers.forEach((a, id) => {
      counts[a.choice]++
      const p = store.players.get(id)
      if (p && a.choice === q.answer) {
        const speed = Math.round(MAX_SPEED_BONUS * Math.min(1, a.remaining / total))
        p.gain = BASE_POINTS + speed
        p.score += p.gain
        p.correct++
      }
    })
    const board = sortPlayers([...store.players.values()])
      .slice(0, 5)
      .map((p) => ({ ...p }))
    store.deadline = Date.now() + REVEAL_MS
    setReveal({ counts, correctIndex: q.answer, answered: store.answers.size, board })
    setMsLeft(REVEAL_MS)
    setPhase('reveal')
  }

  function finish() {
    if (store.phase === 'final') return
    setPhase('final')
    const sorted = sortPlayers([...store.players.values()])
    track('stream_game_completed', {
      channel,
      category,
      rounds: store.questions.length,
      seconds_per_question: seconds,
      players: store.players.size,
      top_score: sorted[0]?.score ?? 0,
      bots,
    })
  }

  function advance() {
    if (store.phase !== 'reveal') return
    const next = store.round + 1
    if (next < store.questions.length) beginQuestion(next)
    else finish()
  }

  function startGame() {
    if (store.phase !== 'lobby' || store.players.size === 0) return
    store.questions = createQuestionSource(category).take(rounds)
    store.players.forEach((p) => {
      p.score = 0
      p.correct = 0
      p.gain = 0
    })
    beginQuestion(0)
  }

  /** Skip the current question (reveals it now) or the reveal (moves on now). */
  function skip() {
    if (store.phase === 'question') endQuestion()
    else if (store.phase === 'reveal') advance()
  }

  /** End the game now and show the final screen. */
  function end() {
    if (store.phase === 'question' || store.phase === 'reveal') finish()
  }

  /** Back to the lobby with the same players and chat connection. */
  function playAgain() {
    store.players.forEach((p) => {
      p.score = 0
      p.correct = 0
      p.gain = 0
    })
    store.answers.clear()
    setReveal(null)
    setRound(0)
    setPhase('lobby')
  }

  // Long-lived callbacks (chat, timers, bots) always call the latest closures.
  const latest = useRef({ onChat, endQuestion, advance })
  latest.current = { onChat, endQuestion, advance }

  // Announce the lobby once.
  useEffect(() => {
    if (store.lobbyTracked) return
    store.lobbyTracked = true
    track('stream_lobby_started', { channel, category, rounds, seconds_per_question: seconds, bots })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Twitch chat connection (anonymous, read-only).
  useEffect(() => {
    if (!channel) {
      setStatus('demo')
      return
    }
    const chat = createTwitchChat(channel)
    chat.onStatus(setStatus)
    chat.onMessage((m) => latest.current.onChat(m))
    return () => chat.close()
  }, [channel])

  // Countdown for the question, and for the reveal.
  useEffect(() => {
    if (phase !== 'question' && phase !== 'reveal') return
    const id = setInterval(() => {
      const left = store.deadline - Date.now()
      if (left > 0) {
        setMsLeft(left)
        return
      }
      clearInterval(id)
      setMsLeft(0)
      if (phase === 'question') latest.current.endQuestion()
      else latest.current.advance()
    }, 100)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round])

  // Test bots: join over the first few seconds of the lobby.
  useEffect(() => {
    if (!bots) return
    const timers = BOT_NAMES.map((name, i) =>
      setTimeout(() => {
        latest.current.onChat({
          userId: `bot-${i}`,
          login: name.toLowerCase(),
          displayName: name,
          text: '!join',
          tags: {},
        })
      }, 400 + i * 350),
    )
    return () => timers.forEach(clearTimeout)
  }, [bots])

  // Test bots: answer each question with random delay and accuracy.
  useEffect(() => {
    if (!bots || phase !== 'question') return
    const q = store.questions[store.round]
    if (!q) return
    const timers = BOT_NAMES.map((name, i) => {
      if (Math.random() < 0.08) return undefined // this bot sits the question out
      const accuracy = 0.35 + (i % 6) * 0.1 // 35% to 85%
      const delay = 700 + Math.random() * (seconds * 1000 * 0.8 - 700)
      let choice = q.answer
      if (Math.random() > accuracy) {
        const wrong = [0, 1, 2, 3].filter((n) => n !== q.answer)
        choice = wrong[Math.floor(Math.random() * wrong.length)]
      }
      const styles = [(n: number) => 'abcd'[n], (n: number) => `!${'abcd'[n]}`, (n: number) => 'ABCD'[n], (n: number) => String(n + 1)]
      const text = styles[i % styles.length](choice)
      return setTimeout(() => {
        latest.current.onChat({ userId: `bot-${i}`, login: name.toLowerCase(), displayName: name, text, tags: {} })
      }, delay)
    })
    return () => timers.forEach((t) => t && clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bots, phase, round])

  useEffect(
    () => () => {
      if (store.bumpTimer) clearTimeout(store.bumpTimer)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const players = sortPlayers([...store.players.values()])

  return {
    status,
    phase,
    round,
    rounds: store.questions.length || rounds,
    question: phase === 'lobby' ? null : (store.questions[round] ?? null),
    msLeft,
    totalMs: seconds * 1000,
    answeredCount: store.answers.size,
    players,
    playerCount: players.length,
    reveal,
    startGame,
    skip,
    end,
    playAgain,
  }
}
