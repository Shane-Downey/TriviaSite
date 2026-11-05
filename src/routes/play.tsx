import { useEffect, useRef, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Timer, Trophy } from 'lucide-react'
import { PLAY_CATEGORIES, getCategory } from '#/lib/categories'
import type { Category } from '#/lib/categories'
import { QUESTIONS_PER_QUIZ, buildQuiz } from '#/lib/questions'
import type { Question } from '#/lib/questions'
import { saveScore, track, useHighScores } from '#/lib/storage'
import { useAuth } from '#/lib/auth'
import { Quiz, SECONDS_PER_QUESTION } from '#/components/Quiz'
import type { QuizResult } from '#/components/Quiz'
import { Results } from '#/components/Results'

const TITLE = 'Play Trivia: myBusiness Trivia'
const DESCRIPTION =
  'Choose a category and play 10 timed trivia questions. Build a streak for bonus points and beat your high score.'

export const Route = createFileRoute('/play')({
  validateSearch: (search: Record<string, unknown>): { category?: string } => ({
    category: typeof search.category === 'string' ? search.category : undefined,
  }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  }),
  component: Play,
})

type Game =
  | { phase: 'choose' }
  | { phase: 'playing'; category: Category; questions: Question[]; round: number }
  | { phase: 'results'; category: Category; result: QuizResult; best: number; isNewBest: boolean }

function Play() {
  const { category: categoryParam } = Route.useSearch()
  const navigate = useNavigate()
  const { client, user } = useAuth()
  const scores = useHighScores()
  const [game, setGame] = useState<Game>({ phase: 'choose' })
  const handledParam = useRef(false)

  function start(category: Category) {
    setGame({ phase: 'playing', category, questions: buildQuiz(category.id), round: Date.now() })
    track('quiz_started', { category: category.id, category_name: category.name })
    window.scrollTo({ top: 0 })
  }

  // Deep links such as /play?category=science start that category straight away.
  useEffect(() => {
    if (handledParam.current) return
    handledParam.current = true
    const category = getCategory(categoryParam)
    if (category) {
      start(category)
      void navigate({ to: '/play', search: {}, replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function finish(category: Category, result: QuizResult) {
    const { best, isNewBest } = await saveScore(category.id, result.score, client, user?.id)
    track('quiz_completed', {
      category: category.id,
      category_name: category.name,
      score: result.score,
      correct: result.correct,
      total: result.total,
      best_streak: result.bestStreak,
    })
    setGame({ phase: 'results', category, result, best, isNewBest })
    window.scrollTo({ top: 0 })
  }

  if (game.phase === 'playing') {
    return (
      <Quiz
        key={`${game.category.id}-${game.round}`}
        label={game.category.name}
        icon={game.category.icon}
        questions={game.questions}
        onFinish={(result) => finish(game.category, result)}
      />
    )
  }

  if (game.phase === 'results') {
    return (
      <Results
        category={game.category}
        result={game.result}
        best={game.best}
        isNewBest={game.isNewBest}
        onReplay={() => start(game.category)}
        onChoose={() => setGame({ phase: 'choose' })}
      />
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="choose-title">
      <h1 id="choose-title" className="text-4xl font-extrabold sm:text-6xl">
        Pick a category
      </h1>
      <p className="mt-2 inline-flex flex-wrap items-center gap-x-2 text-muted">
        <Timer size={18} aria-hidden="true" />
        {QUESTIONS_PER_QUIZ} questions, {SECONDS_PER_QUESTION} seconds each. Streaks earn bonus points.
      </p>
      <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {PLAY_CATEGORIES.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => start(c)}
              className="card flex h-full w-full cursor-pointer flex-col items-start gap-3 p-5 text-left transition-transform hover:-translate-y-1 hover:border-ink"
            >
              <span className="grid size-12 place-items-center rounded-card border-2 border-ink bg-sun text-ink">
                <c.icon size={24} aria-hidden="true" />
              </span>
              <span className="font-display text-2xl font-bold">{c.name}</span>
              <span className="text-muted">{c.blurb}</span>
              <span className="mt-auto flex w-full items-center justify-between pt-2 text-sm font-extrabold">
                <span className="inline-flex items-center gap-1.5">
                  <Trophy size={16} aria-hidden="true" />
                  {scores[c.id] ? `Best: ${scores[c.id].toLocaleString()}` : 'No score yet'}
                </span>
                <span className="inline-flex items-center gap-1 underline decoration-accent decoration-4 underline-offset-4">
                  Start <ArrowRight size={16} aria-hidden="true" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
