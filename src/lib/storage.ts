import { useEffect, useState } from 'react'

const KEY = 'mybusiness-trivia-high-scores'

export type HighScores = Record<string, number>

export function readScores(): HighScores {
  if (typeof window === 'undefined') return {}
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? '{}')
    return parsed && typeof parsed === 'object' ? (parsed as HighScores) : {}
  } catch {
    return {}
  }
}

/** Saves the score if it beats the stored best for that category. */
export function saveScore(category: string, score: number) {
  const scores = readScores()
  const previous = scores[category] ?? 0
  const isNewBest = score > previous
  const best = isNewBest ? score : previous
  if (isNewBest) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ ...scores, [category]: score }))
    } catch {
      // Storage may be blocked (private mode); the game still works.
    }
  }
  return { best, isNewBest, previous }
}

/** High scores, read after mount so server and client markup match. */
export function useHighScores(): HighScores {
  const [scores, setScores] = useState<HighScores>({})
  useEffect(() => {
    setScores(readScores())
  }, [])
  return scores
}

type WhopWindow = Window & {
  whop?: { track?: (event: string, props?: Record<string, unknown>) => void }
}

export function track(event: string, props?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  try {
    ;(window as WhopWindow).whop?.track?.(event, props)
  } catch {
    // Tracking must never break the game.
  }
}
