import { useEffect, useRef } from 'react'
import { Flame, RotateCcw, Shuffle, Target, Trophy } from 'lucide-react'
import type { Category } from '#/lib/categories'
import type { QuizResult } from './Quiz'

function rating(correct: number, total: number) {
  const ratio = correct / total
  if (ratio === 1) return { title: 'Flawless! Trivia legend', body: 'Every single answer right. Frame this one.' }
  if (ratio >= 0.8) return { title: 'Brilliant!', body: 'You really know your stuff. Almost perfect.' }
  if (ratio >= 0.6) return { title: 'Nice work!', body: 'Solid score. A rematch could push you higher.' }
  if (ratio >= 0.4) return { title: 'Not bad at all', body: 'You’re warming up. Another round will sharpen you.' }
  return { title: 'Good effort!', body: 'Every expert started somewhere. Give it another go.' }
}

export function Results({
  category,
  result,
  best,
  isNewBest,
  onReplay,
  onChoose,
}: {
  category: Category
  result: QuizResult
  best: number
  isNewBest: boolean
  onReplay: () => void
  onChoose: () => void
}) {
  const r = rating(result.correct, result.total)
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const stats = [
    { label: 'Correct', value: `${result.correct} / ${result.total}`, icon: Target },
    { label: 'Best streak', value: String(result.bestStreak), icon: Flame },
    { label: `${category.name} best`, value: best.toLocaleString(), icon: Trophy },
  ]

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="results-title">
      <div className="card p-6 text-center sm:p-10">
        {isNewBest && (
          <p className="m-0 mb-3 inline-flex items-center gap-2 rounded-card bg-sun px-3 py-1 text-sm font-extrabold">
            <Trophy size={16} aria-hidden="true" /> New high score!
          </p>
        )}
        <h2 id="results-title" ref={headingRef} tabIndex={-1} className="text-4xl font-extrabold text-balance outline-none sm:text-5xl">
          {r.title}
        </h2>
        <p className="mt-2 text-muted">{r.body}</p>

        <p className="m-0 mt-6 text-sm font-extrabold tracking-wide text-muted uppercase">Final score</p>
        <p className="m-0 font-display text-7xl leading-none font-extrabold text-accent sm:text-8xl">
          {result.score.toLocaleString()}
        </p>

        <dl className="m-0 mt-8 grid gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-card border-2 border-line bg-paper p-4">
              <dt className="flex items-center justify-center gap-1.5 text-sm font-bold text-muted">
                <s.icon size={16} aria-hidden="true" /> {s.label}
              </dt>
              <dd className="m-0 mt-1 font-display text-3xl font-extrabold">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={onReplay} className="btn btn-primary">
            <RotateCcw size={20} aria-hidden="true" /> Play again
          </button>
          <button type="button" onClick={onChoose} className="btn btn-ghost">
            <Shuffle size={20} aria-hidden="true" /> Try another category
          </button>
        </div>
      </div>
    </section>
  )
}
