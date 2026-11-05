import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Flame, Heart, Timer, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Question } from '#/lib/questions'

export const SECONDS_PER_QUESTION = 20
const BASE_POINTS = 100
const BONUS_PER_STREAK_STEP = 20
const MAX_BONUS_STEPS = 5

export type QuizResult = {
  score: number
  correct: number
  total: number
  bestStreak: number
  /** One entry per answered question, in order (true = correct). */
  results: boolean[]
}

type Picked = { choice: number | null; points: number }

export function Quiz({
  label,
  icon: Icon,
  questions: initialQuestions,
  onFinish,
  secondsFor,
  lives: maxLives,
  loadMore,
}: {
  label: string
  icon: LucideIcon
  questions: Question[]
  onFinish: (result: QuizResult) => void
  /** Seconds allowed for the question at this index. Defaults to 20. */
  secondsFor?: (index: number) => number
  /** Enables lives mode (endless): a wrong answer or timeout costs a life, 0 ends the run. */
  lives?: number
  /** Called when the run needs more questions (endless). */
  loadMore?: () => Question[]
}) {
  const getSeconds = (i: number) => (secondsFor ? secondsFor(i) : SECONDS_PER_QUESTION)
  const [questions, setQuestions] = useState(initialQuestions)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<Picked | null>(null)
  const [score, setScore] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [lives, setLives] = useState(maxLives ?? 0)
  const [results, setResults] = useState<boolean[]>([])
  const [duration, setDuration] = useState(() => getSeconds(0))
  const [msLeft, setMsLeft] = useState(() => getSeconds(0) * 1000)
  const nextRef = useRef<HTMLButtonElement>(null)

  const question = questions[index]
  const total = questions.length
  const locked = picked !== null
  const livesMode = maxLives !== undefined
  const isLast = livesMode ? locked && lives <= 0 : index === total - 1

  function answer(choice: number | null) {
    if (locked) return
    const isRight = choice === question.answer
    const bonus = isRight ? Math.min(streak, MAX_BONUS_STEPS) * BONUS_PER_STREAK_STEP : 0
    const points = isRight ? BASE_POINTS + bonus : 0
    const nextStreak = isRight ? streak + 1 : 0
    setPicked({ choice, points })
    setScore((s) => s + points)
    setStreak(nextStreak)
    setResults((r) => [...r, isRight])
    if (isRight) setCorrect((c) => c + 1)
    else if (livesMode) setLives((l) => Math.max(0, l - 1))
    setBestStreak((b) => Math.max(b, nextStreak))
  }

  // Keep the latest handler available to the timer and key listeners.
  const answerRef = useRef(answer)
  answerRef.current = answer

  // Countdown for the current question.
  useEffect(() => {
    if (locked) return
    const end = Date.now() + duration * 1000
    setMsLeft(duration * 1000)
    const id = window.setInterval(() => {
      const left = end - Date.now()
      if (left <= 0) {
        window.clearInterval(id)
        setMsLeft(0)
        answerRef.current(null)
      } else {
        setMsLeft(left)
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [index, locked, duration])

  // Number keys 1-6 pick an answer.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (n >= 1 && n <= 6) answerRef.current(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Move focus to "Next" once an answer is locked in, so keyboard users can continue.
  useEffect(() => {
    if (locked) nextRef.current?.focus()
  }, [locked])

  function next() {
    if (isLast) {
      onFinish({ score, correct, total: livesMode ? results.length : total, bestStreak, results })
      return
    }
    if (loadMore && index + 1 >= questions.length) {
      const extra = loadMore()
      setQuestions((q) => [...q, ...extra])
    }
    setDuration(getSeconds(index + 1))
    setIndex((i) => i + 1)
    setPicked(null)
  }

  const secondsLeft = Math.ceil(msLeft / 1000)
  const lowTime = secondsLeft <= 5
  const timedOut = locked && picked.choice === null
  const gotIt = locked && picked.choice === question.answer

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10" aria-label={`${label} quiz`}>
      {/* Status row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold">
        <span className="inline-flex items-center gap-2">
          <Icon size={16} aria-hidden="true" />
          {label}
        </span>
        <span className="inline-flex items-center gap-2">
          {livesMode && (
            <span className="inline-flex items-center gap-0.5 text-accent" role="img" aria-label={`${lives} of ${maxLives} lives left`}>
              {Array.from({ length: maxLives }, (_, i) => (
                <Heart
                  key={i}
                  size={18}
                  aria-hidden="true"
                  fill={i < lives ? 'currentColor' : 'none'}
                  className={i < lives ? '' : 'text-muted'}
                />
              ))}
            </span>
          )}
          <span className="rounded-card bg-sun px-2.5 py-1" aria-label={`Score ${score}`}>
            {score.toLocaleString()} pts
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-card border-2 px-2 py-0.5 ${
              streak > 0 ? 'border-ink bg-card' : 'border-line text-muted'
            }`}
            aria-label={`Streak ${streak}`}
          >
            <Flame size={14} aria-hidden="true" /> {streak}
          </span>
        </span>
      </div>

      {/* Progress */}
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-sm font-bold text-muted">
          <span>{livesMode ? `Question ${index + 1}` : `Question ${index + 1} of ${total}`}</span>
        </div>
        {!livesMode && (
          <div
            className="h-3 overflow-hidden rounded-card bg-line"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={index + (locked ? 1 : 0)}
          >
            <div
              className="h-full bg-accent transition-[width] duration-300"
              style={{ width: `${((index + (locked ? 1 : 0)) / total) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Question card */}
      <div className="card mt-5 p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <div
            role="timer"
            aria-label={`${secondsLeft} seconds left`}
            className={`inline-flex min-w-20 items-center justify-center gap-1.5 rounded-card border-2 px-3 py-1 font-display text-xl font-extrabold tabular-nums ${
              lowTime && !locked ? 'border-accent bg-accent text-accent-ink' : 'border-ink bg-card'
            }`}
          >
            <Timer size={18} aria-hidden="true" /> {secondsLeft}s
          </div>
          <div className="h-3 flex-1 overflow-hidden rounded-card bg-line" aria-hidden="true">
            <div
              className={`h-full ${lowTime ? 'bg-accent' : 'bg-ink'}`}
              style={{ width: `${(msLeft / (duration * 1000)) * 100}%` }}
            />
          </div>
        </div>

        <h2 id="question" className="mt-5 text-3xl font-bold text-balance sm:text-4xl">
          {question.prompt}
        </h2>

        <div role="group" aria-labelledby="question" className="mt-5 grid gap-3">
          {question.options.map((option, i) => {
            const isAnswer = i === question.answer
            const isPicked = picked?.choice === i
            let style = 'border-line bg-card hover:border-ink'
            if (locked && isAnswer) style = 'border-correct bg-correct-soft text-ink'
            else if (locked && isPicked) style = 'border-incorrect bg-incorrect-soft text-ink'
            else if (locked) style = 'border-line bg-card text-muted'
            return (
              <button
                key={option}
                type="button"
                onClick={() => answer(i)}
                disabled={locked}
                aria-keyshortcuts={String(i + 1)}
                className={`flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-card border-2 px-3 py-2 text-left text-lg font-bold transition-colors disabled:cursor-default ${style}`}
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-card bg-paper font-display text-base font-extrabold"
                >
                  {i + 1}
                </span>
                <span className="flex-1">{option}</span>
                {locked && isAnswer && (
                  <>
                    <Check size={22} className="shrink-0 text-correct" aria-hidden="true" />
                    <span className="sr-only">Correct answer</span>
                  </>
                )}
                {locked && isPicked && !isAnswer && (
                  <>
                    <X size={22} className="shrink-0 text-incorrect" aria-hidden="true" />
                    <span className="sr-only">Your answer, incorrect</span>
                  </>
                )}
              </button>
            )
          })}
        </div>

        {/* Feedback */}
        <div aria-live="polite" className="mt-4 min-h-7 font-bold">
          {locked && (
            <p className={`m-0 flex items-center gap-2 ${gotIt ? 'text-correct' : 'text-incorrect'}`}>
              {gotIt ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
              {gotIt
                ? `Correct! +${picked.points} points${picked.points > BASE_POINTS ? ` (streak bonus +${picked.points - BASE_POINTS})` : ''}`
                : timedOut
                  ? `Time’s up! The answer was ${question.options[question.answer]}.`
                  : `Not quite. The answer was ${question.options[question.answer]}.`}
            </p>
          )}
        </div>

        <div className="mt-2 flex min-h-12 justify-end">
          {locked && (
            <button ref={nextRef} type="button" onClick={next} className="btn btn-primary">
              {isLast ? (livesMode ? 'Out of lives: see results' : 'See results') : 'Next question'} <ArrowRight size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <p className="mt-3 text-center text-sm text-muted">Tip: press 1–4 on your keyboard to answer.</p>
    </section>
  )
}
