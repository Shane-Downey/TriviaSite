import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Flame, Heart, Infinity as InfinityIcon, Play, RotateCcw, Shuffle, Target, Trophy } from 'lucide-react'
import { Quiz } from '#/components/Quiz'
import type { QuizResult } from '#/components/Quiz'
import { CATEGORIES } from '#/lib/categories'
import type { CategoryId } from '#/lib/categories'
import { createQuestionSource } from '#/lib/questions'
import type { Question } from '#/lib/questions'
import { saveScore, track, useHighScores } from '#/lib/storage'
import { useAuth } from '#/lib/auth'

const TITLE = 'Endless Mode: myBusiness Trivia'
const DESCRIPTION =
  'Five lives, no finish line. Answer until you run out of hearts while the clock gets faster. How long can you last?'

const LIVES = 5
const START_SECONDS = 20
const FLOOR_SECONDS = 10
const BEST_KEY = 'endless'

/** 20s at the start, one second less every two questions, never below 10s. */
function secondsFor(index: number) {
  return Math.max(FLOOR_SECONDS, START_SECONDS - Math.floor(index / 2))
}

export const Route = createFileRoute('/endless')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  }),
  component: Endless,
})

type Choice = CategoryId | 'all'

type Game =
  | { phase: 'setup' }
  | { phase: 'playing'; choice: Choice; label: string; questions: Question[]; loadMore: () => Question[]; run: number }
  | { phase: 'over'; choice: Choice; label: string; result: QuizResult; best: number; isNewBest: boolean }

function Endless() {
  const { client, user } = useAuth()
  const scores = useHighScores()
  const [choice, setChoice] = useState<Choice>('all')
  const [game, setGame] = useState<Game>({ phase: 'setup' })
  const startRef = useRef<HTMLButtonElement>(null)

  function start(c: Choice) {
    const source = createQuestionSource(c)
    const label = c === 'all' ? 'All categories' : (CATEGORIES.find((x) => x.id === c)?.name ?? 'Endless')
    setGame({
      phase: 'playing',
      choice: c,
      label,
      questions: source.take(10),
      loadMore: () => source.take(10),
      run: Date.now(),
    })
    track('endless_started', { category: c })
    window.scrollTo({ top: 0 })
  }

  async function finish(g: Extract<Game, { phase: 'playing' }>, result: QuizResult) {
    const { best, isNewBest } = await saveScore(BEST_KEY, result.score, client, user?.id)
    track('endless_completed', {
      category: g.choice,
      score: result.score,
      questions_answered: result.total,
      correct: result.correct,
      best_streak: result.bestStreak,
    })
    setGame({ phase: 'over', choice: g.choice, label: g.label, result, best, isNewBest })
    window.scrollTo({ top: 0 })
  }

  if (game.phase === 'playing') {
    return (
      <Quiz
        key={game.run}
        label={`Endless · ${game.label}`}
        icon={InfinityIcon}
        questions={game.questions}
        lives={LIVES}
        secondsFor={secondsFor}
        loadMore={game.loadMore}
        onFinish={(r) => finish(game, r)}
      />
    )
  }

  if (game.phase === 'over') {
    return <GameOver game={game} result={game.result} onAgain={() => start(game.choice)} onSetup={() => setGame({ phase: 'setup' })} />
  }

  const options: { id: Choice; name: string }[] = [{ id: 'all', name: 'All categories' }, ...CATEGORIES.map((c) => ({ id: c.id, name: c.name }))]

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="endless-title">
      <p className="m-0 inline-flex items-center gap-2 rounded-card bg-sun px-3 py-1 text-sm font-extrabold">
        <InfinityIcon size={16} aria-hidden="true" /> No finish line
      </p>
      <h1 id="endless-title" className="mt-4 text-4xl font-extrabold text-balance sm:text-6xl">
        Endless mode
      </h1>
      <p className="mt-3 text-lg text-muted">
        You have {LIVES} hearts. A wrong answer or a timeout costs one. The clock starts at {START_SECONDS} seconds and speeds up to{' '}
        {FLOOR_SECONDS}. No question repeats until the whole bank has been used.
      </p>

      <div className="card mt-6 p-5 sm:p-6">
        <div role="radiogroup" aria-labelledby="endless-cat" className="grid gap-2">
          <p id="endless-cat" className="m-0 font-display text-xl font-bold">
            Category
          </p>
          <div className="flex flex-wrap gap-2">
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={choice === o.id}
                onClick={() => setChoice(o.id)}
                className={`chip cursor-pointer ${choice === o.id ? 'border-ink bg-sun' : 'hover:border-ink'}`}
              >
                {o.name}
              </button>
            ))}
          </div>
        </div>
        <p className="m-0 mt-4 flex items-center gap-2 text-sm font-bold text-muted">
          <Trophy size={16} aria-hidden="true" />
          {scores[BEST_KEY] ? `Personal best: ${scores[BEST_KEY].toLocaleString()}` : 'No endless score yet'}
        </p>
        <button ref={startRef} type="button" onClick={() => start(choice)} className="btn btn-primary mt-5 w-full sm:w-auto">
          <Play size={20} aria-hidden="true" /> Start run
        </button>
      </div>
    </section>
  )
}

function GameOver({
  game,
  result,
  onAgain,
  onSetup,
}: {
  game: Extract<Game, { phase: 'over' }>
  result: QuizResult
  onAgain: () => void
  onSetup: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const stats = [
    { label: 'Questions answered', value: String(result.total), icon: Target },
    { label: 'Correct', value: String(result.correct), icon: Heart },
    { label: 'Best streak', value: String(result.bestStreak), icon: Flame },
    { label: 'Personal best', value: game.best.toLocaleString(), icon: Trophy },
  ]

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="over-title">
      <div className="card p-6 text-center sm:p-10">
        {game.isNewBest && (
          <p className="m-0 mb-3 inline-flex items-center gap-2 rounded-card bg-sun px-3 py-1 text-sm font-extrabold">
            <Trophy size={16} aria-hidden="true" /> New personal best!
          </p>
        )}
        <h2 id="over-title" ref={headingRef} tabIndex={-1} className="text-4xl font-extrabold outline-none sm:text-5xl">
          Out of hearts
        </h2>
        <p className="mt-2 text-muted">{game.label} · you lasted {result.total} questions.</p>
        <p className="m-0 mt-6 text-sm font-extrabold tracking-wide text-muted uppercase">Final score</p>
        <p className="m-0 font-display text-7xl leading-none font-extrabold text-accent sm:text-8xl">{result.score.toLocaleString()}</p>

        <dl className="m-0 mt-8 grid grid-cols-2 gap-3">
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
          <button type="button" onClick={onAgain} className="btn btn-primary">
            <RotateCcw size={20} aria-hidden="true" /> Play again
          </button>
          <button type="button" onClick={onSetup} className="btn btn-ghost">
            <Shuffle size={20} aria-hidden="true" /> Change category
          </button>
        </div>
      </div>
    </section>
  )
}
