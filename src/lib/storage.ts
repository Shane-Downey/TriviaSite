import { useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { useAuth } from './auth'

const KEY = 'mybusiness-trivia-high-scores'

export type HighScores = Record<string, number>

function writeScores(scores: HighScores) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(scores))
  } catch {
    // Storage may be blocked; the game still works for this session.
  }
}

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
export async function saveScore(category: string, score: number, client?: SupabaseClient | null, userId?: string) {
  const scores = readScores()
  const previous = scores[category] ?? 0
  const isNewBest = score > previous
  let best = isNewBest ? score : previous
  if (isNewBest) writeScores({ ...scores, [category]: score })

  if (client && userId) {
    try {
      const { data, error } = await client.rpc('save_high_score', {
        p_category: category,
        p_score: score,
      })
      const saved = Array.isArray(data) ? data[0] : data
      if (!error && saved && typeof saved.best_score === 'number') {
        best = saved.best_score
        writeScores({ ...readScores(), [category]: best })
        return {
          best,
          isNewBest: Boolean(saved.is_new_best),
          previous: Number(saved.previous_score) || 0,
        }
      }
    } catch {
      // An account sync failure must not block the local result.
    }
  }

  return { best, isNewBest, previous }
}

/** High scores, read after mount so server and client markup match. */
export function useHighScores(): HighScores {
  const { client, user } = useAuth()
  const [scores, setScores] = useState<HighScores>({})

  useEffect(() => {
    let active = true
    const localScores = readScores()
    setScores(localScores)

    if (!client || !user) return
    const supabase = client
    const userId = user.id

    async function loadScores() {
      try {
        await Promise.all(Object.entries(localScores).map(([category, score]) => saveScore(category, score, supabase, userId)))
        const { data, error } = await supabase.from('high_scores').select('category, score')
        if (!active || error || !data) return

        const combined = { ...readScores() }
        for (const row of data) {
          if (typeof row.category === 'string' && typeof row.score === 'number') {
            combined[row.category] = Math.max(combined[row.category] ?? 0, row.score)
          }
        }
        writeScores(combined)
        setScores(combined)
      } catch {
        // Keep showing local scores when the account service is unavailable.
      }
    }

    void loadScores()
    return () => {
      active = false
    }
  }, [client, user])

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
