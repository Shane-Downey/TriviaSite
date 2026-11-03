import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { CalendarDays, Check, Copy, Flame, Hourglass, Play, Target, Trophy } from 'lucide-react'
import { Quiz, SECONDS_PER_QUESTION } from '#/components/Quiz'
import type { QuizResult } from '#/components/Quiz'
import { copyText } from '#/lib/clipboard'
import {
  DAILY_QUESTIONS,
  buildDaily,
  dailyNumber,
  dailyStreak,
  formatCountdown,
  msUntilReset,
  readDaily,
  shareText,
  utcDateString,
  writeDaily,
} from '#/lib/daily'
import type { DailyRecord } from '#/lib/daily'
import { track } from '#/lib/storage'

const TITLE = 'Daily Challenge: myBusiness Trivia'
const DESCRIPTION =
  'Five questions, the same for everyone, once a day. Keep your daily streak alive and share your result.'

export const Route = createFileRoute('/daily')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  }),
  component: Daily,
})

type View = 'loading' | 'intro' | 'playing' | 'done'

function Daily() {
  const [today, setToday] = useState('')
  const [view, setView] = useState<View>('loading')
  const [record, setRecord] = useState<DailyRecord | undefined>()
  const [streak, setStreak] = useState(0)
  const [msLeft, setMsLeft] = useState(0)
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle')
  const playDate = useRef('')
  const viewRef = useRef<View>('loading')
  const todayRef = useRef('')
  viewRef.current = view

  function load(date: string) {
    const existing = readDaily(date)
    todayRef.current = date
    setToday(date)
    setRecord(existing)
    setStreak(dailyStreak(date))
    setView(existing ? 'done' : 'intro')
  }

  // Load after mount (localStorage + the clock are client-only) and watch for the UTC reset.
  useEffect(() => {
    load(utcDateString())
    const id = window.setInterval(() => {
      setMsLeft(msUntilReset())
      const date = utcDateString()
      // A new day started while this page was open.
      if (todayRef.current && date !== todayRef.current && viewRef.current !== 'playing') load(date)
    }, 1000)
    setMsLeft(msUntilReset())
    return () => window.clearInterval(id)
  }, [])

  const questions = useMemo(() => (view === 'playing' ? buildDaily(playDate.current) : []), [view])

  function start() {
    const date = utcDateString()
    playDate.current = date
    todayRef.current = date
    setToday(date)
    // One attempt per day: reserve it now so leaving mid-quiz counts as played.
    writeDaily(date, {
      score: 0,
      correct: 0,
      total: DAILY_QUESTIONS,
      bestStreak: 0,
      results: Array(DAILY_QUESTIONS).fill(false),
      forfeited: true,
    })
    track('daily_started', { date, daily_number: dailyNumber(date) })
    setView('playing')
    window.scrollTo({ top: 0 })
  }

  function finish(result: QuizResult) {
    const date = playDate.current
    const rec: DailyRecord = {
      score: result.score,
      correct: result.correct,
      total: result.total,
      bestStreak: result.bestStreak,
      results: result.results,
    }
    writeDaily(date, rec)
    track('daily_completed', {
      date,
      daily_number: dailyNumber(date),
      score: rec.score,
      correct: rec.correct,
      total: rec.total,
      best_streak: rec.bestStreak,
    })
    setRecord(rec)
    setStreak(dailyStreak(date))
    setView('done')
    window.scrollTo({ top: 0 })
  }

  async function share() {
    if (!record) return
    const ok = await copyText(`${shareText(today, record)}\n${window.location.origin}/daily`)
    setCopied(ok ? 'ok' : 'fail')
    window.setTimeout(() => setCopied('idle'), 2500)
  }

  if (view === 'playing') {
    return (
      <Quiz label={`Daily #${dailyNumber(playDate.current)}`} icon={CalendarDays} questions={questions} onFinish={finish} />
    )
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="daily-title">
      <p className="m-0 inline-flex items-center gap-2 rounded-card bg-sun px-3 py-1 text-sm font-extrabold">
        <CalendarDays size={16} aria-hidden="true" />
        {today ? `Daily #${dailyNumber(today)} · ${today}` : 'Daily Challenge'}
      </p>
      <h1 id="daily-title" className="mt-4 text-4xl font-extrabold text-balance sm:text-6xl">
        Daily Challenge
      </h1>

      {view === 'loading' && (
        <div className="card mt-6 p-6" aria-busy="true">
          <p className="m-0 text-muted">Loading today’s questions…</p>
        </div>
      )}

      {view === 'intro' && (
        <div className="card mt-6 p-6 sm:p-8">
          <p className="m-0 text-lg">
            {DAILY_QUESTIONS} questions from a mix of every category, the same for everyone today. {SECONDS_PER_QUESTION} seconds each,
            with streak bonuses.
          </p>
          <ul className="m-0 mt-4 grid list-none gap-2 p-0 text-muted">
            <li className="flex items-center gap-2">
              <Target size={18} aria-hidden="true" /> One attempt per day. Leaving mid-quiz counts as played.
            </li>
            <li className="flex items-center gap-2">
              <Hourglass size={18} aria-hidden="true" /> New questions at midnight UTC
              {msLeft > 0 && <span className="font-extrabold text-ink tabular-nums">({formatCountdown(msLeft)})</span>}.
            </li>
          </ul>
          <button type="button" onClick={start} className="btn btn-primary mt-6 w-full sm:w-auto">
            <Play size={20} aria-hidden="true" /> Start today’s challenge
          </button>
        </div>
      )}

      {view === 'done' && record && (
        <div className="card mt-6 p-6 text-center sm:p-8">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            {record.forfeited ? 'Today’s attempt is used' : 'You’ve played today’s challenge'}
          </h2>
          <p className="m-0 mt-1 text-muted">
            {record.forfeited ? 'You left before finishing, so today counts as played.' : 'Come back tomorrow for five fresh questions.'}
          </p>

          <p className="m-0 mt-6 text-sm font-extrabold tracking-wide text-muted uppercase">Today’s score</p>
          <p className="m-0 font-display text-7xl leading-none font-extrabold text-accent">{record.score.toLocaleString()}</p>
          <p className="m-0 mt-3 text-2xl tracking-widest" aria-label={`${record.correct} of ${record.total} correct`}>
            {Array.from({ length: record.total }, (_, i) => (record.results[i] ? '🟩' : '🟥')).join('')}
          </p>
          <p className="m-0 mt-1 font-bold">
            {record.correct}/{record.total} correct
          </p>

          <dl className="m-0 mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-card border-2 border-line bg-paper p-4">
              <dt className="flex items-center justify-center gap-1.5 text-sm font-bold text-muted">
                <Flame size={16} aria-hidden="true" /> Daily streak
              </dt>
              <dd className="m-0 mt-1 font-display text-3xl font-extrabold">
                {streak} {streak === 1 ? 'day' : 'days'}
              </dd>
            </div>
            <div className="rounded-card border-2 border-line bg-paper p-4">
              <dt className="flex items-center justify-center gap-1.5 text-sm font-bold text-muted">
                <Trophy size={16} aria-hidden="true" /> Best streak
              </dt>
              <dd className="m-0 mt-1 font-display text-3xl font-extrabold">{record.bestStreak}</dd>
            </div>
            <div className="rounded-card border-2 border-line bg-paper p-4">
              <dt className="flex items-center justify-center gap-1.5 text-sm font-bold text-muted">
                <Hourglass size={16} aria-hidden="true" /> Next daily in
              </dt>
              <dd className="m-0 mt-1 font-display text-3xl font-extrabold tabular-nums">{formatCountdown(msLeft)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button type="button" onClick={share} className="btn btn-primary">
              {copied === 'ok' ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
              {copied === 'ok' ? 'Copied!' : copied === 'fail' ? 'Copy failed' : 'Share result'}
            </button>
            <Link to="/play" className="btn btn-ghost">
              Play classic while you wait
            </Link>
          </div>
          <p className="sr-only" role="status">
            {copied === 'ok' ? 'Result copied to clipboard' : copied === 'fail' ? 'Could not copy the result' : ''}
          </p>
        </div>
      )}
    </section>
  )
}
