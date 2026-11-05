import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  CalendarDays,
  Check,
  Flame,
  Gamepad2,
  Infinity as InfinityIcon,
  Radio,
  Timer,
  Trophy,
} from 'lucide-react'
import { PLAY_CATEGORIES } from '#/lib/categories'
import { QUESTIONS_PER_QUIZ } from '#/lib/questions'
import { useHighScores } from '#/lib/storage'

const TITLE = 'myBusiness Trivia: How much do you really know?'
const DESCRIPTION =
  'Pick a category, answer 10 questions in 20 seconds each and build a streak for bonus points. Free trivia in six categories.'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  }),
  component: Home,
})

const MODES = [
  {
    to: '/play',
    icon: Gamepad2,
    tint: 'bg-sun',
    title: 'Classic',
    body: 'Pick a category and race through 10 questions with streak bonuses.',
    tag: '10 questions · 20s',
    cta: 'Play',
  },
  {
    to: '/daily',
    icon: CalendarDays,
    tint: 'bg-accent',
    title: 'Daily Challenge',
    body: 'The same 5 mixed questions for everyone, once a day. Keep your streak and share your grid.',
    tag: '1 attempt per day',
    cta: 'Take it',
  },
  {
    to: '/endless',
    icon: InfinityIcon,
    tint: 'bg-sun',
    title: 'Endless',
    body: 'Five hearts and no finish line. The clock speeds up as you go.',
    tag: '5 lives · no end',
    cta: 'Go',
  },
  {
    to: '/stream',
    icon: Radio,
    tint: 'bg-accent',
    title: 'Stream Lobby',
    body: 'Host live trivia on Twitch. Viewers answer by typing in chat.',
    tag: 'Twitch chat · multiplayer',
    cta: 'Host',
  },
] as const

const STEPS = [
  { title: 'Pick a category', body: 'Choose from six topics, from science to sports.' },
  { title: `${QUESTIONS_PER_QUIZ} questions`, body: 'Every round is a fresh draw from our question bank.' },
  { title: '20 seconds each', body: 'Beat the countdown. Run out of time and the question is lost.' },
  { title: 'Earn a streak bonus', body: 'Each correct answer in a row adds extra points, so stay hot.' },
]

function Home() {
  const scores = useHighScores()

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-2 md:items-center md:py-16">
        <div>
          <p className="m-0 inline-flex items-center gap-2 rounded-card bg-sun px-3 py-1 text-sm font-extrabold">
            <Flame size={16} aria-hidden="true" /> Free daily brain workout
          </p>
          <h1 className="mt-4 text-5xl font-extrabold text-balance sm:text-6xl lg:text-7xl">
            How much do you <span className="text-accent">really</span> know?
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            Quick rounds, tricky questions and a ticking clock. Pick a topic, build a streak and see how high you can
            score.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/play" className="btn btn-primary">
              Play now <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-2 p-0" aria-label="Categories">
            {PLAY_CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link to="/play" search={{ category: c.id }} className="chip hover:border-ink">
                  <c.icon size={16} aria-hidden="true" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Decorative sample question */}
        <div aria-hidden="true" className="card relative p-5 sm:p-6 md:rotate-1">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span className="text-muted">Question 4 of 10</span>
            <span className="inline-flex items-center gap-1 rounded-card bg-sun px-2.5 py-1">
              <Flame size={14} /> 3 in a row
            </span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-card bg-line">
            <div className="h-full w-2/5 bg-accent" />
          </div>
          <p className="mt-5 font-display text-2xl leading-tight font-bold">Which planet is known as the Red Planet?</p>
          <div className="mt-4 grid gap-2.5">
            {['Venus', 'Mars', 'Jupiter', 'Mercury'].map((o) => (
              <div
                key={o}
                className={`flex min-h-12 items-center justify-between rounded-card border-2 px-4 font-bold ${
                  o === 'Mars' ? 'border-correct bg-correct-soft text-correct' : 'border-line bg-card'
                }`}
              >
                {o}
                {o === 'Mars' && <Check size={18} />}
              </div>
            ))}
          </div>
          <p className="mt-4 mb-0 flex items-center gap-2 text-sm font-extrabold text-correct">
            <Check size={16} /> Correct! +140 points
          </p>
        </div>
      </section>

      {/* Ways to play */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="modes-title">
        <h2 id="modes-title" className="text-4xl font-extrabold sm:text-5xl">
          Ways to play
        </h2>
        <p className="mt-2 max-w-xl text-muted">Solo sprints, a daily puzzle, a run that never ends, or a live game with your Twitch chat.</p>
        <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {MODES.map((m) => (
            <li key={m.title}>
              <Link
                to={m.to}
                className="card group flex h-full flex-col gap-3 p-5 no-underline transition-transform hover:-translate-y-1 hover:border-ink"
              >
                <span className={`grid size-12 place-items-center rounded-card border-2 border-ink ${m.tint}`}>
                  <m.icon size={24} aria-hidden="true" />
                </span>
                <span className="font-display text-2xl font-bold text-ink">{m.title}</span>
                <span className="text-muted">{m.body}</span>
                <span className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm font-extrabold text-ink">
                  <span className="rounded-card bg-paper px-2.5 py-1">{m.tag}</span>
                  <span className="inline-flex items-center gap-1 underline decoration-accent decoration-4 underline-offset-4">
                    {m.cta} <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Categories */}
      <section className="border-y-2 border-line bg-card" aria-labelledby="categories-title">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 id="categories-title" className="text-4xl font-extrabold sm:text-5xl">
            Choose your arena
          </h2>
          <p className="mt-2 max-w-xl text-muted">Six categories, more than 15 questions each. Your best score is saved on each card.</p>
          <ul className="m-0 mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {PLAY_CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link
                  to="/play"
                  search={{ category: c.id }}
                  className="card group flex h-full flex-col gap-3 p-5 no-underline transition-transform hover:-translate-y-1 hover:border-ink"
                >
                  <span className="grid size-12 place-items-center rounded-card border-2 border-ink bg-sun text-ink">
                    <c.icon size={24} aria-hidden="true" />
                  </span>
                  <span className="font-display text-2xl font-bold text-ink">{c.name}</span>
                  <span className="text-muted">{c.blurb}</span>
                  <span className="mt-auto flex items-center justify-between pt-2 text-sm font-extrabold text-ink">
                    <span className="inline-flex items-center gap-1.5">
                      <Trophy size={16} aria-hidden="true" />
                      {scores[c.id] ? `Best: ${scores[c.id].toLocaleString()}` : 'No score yet'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-accent-ink underline decoration-accent decoration-4 underline-offset-4">
                      Play <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="how-title">
        <h2 id="how-title" className="text-4xl font-extrabold sm:text-5xl">
          How it works
        </h2>
        <ol className="m-0 mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card flex gap-4 p-5 lg:flex-col">
              <span className="grid size-11 shrink-0 place-items-center rounded-card bg-ink font-display text-2xl font-extrabold text-paper">
                {i + 1}
              </span>
              <div>
                <h3 className="text-2xl font-bold">{s.title}</h3>
                <p className="m-0 mt-1 text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="rounded-card border-2 border-ink bg-sun p-6 text-center sm:p-10">
          <Timer size={32} className="mx-auto" aria-hidden="true" />
          <h2 className="mt-3 text-4xl font-extrabold text-balance sm:text-5xl">Ready? The clock is waiting.</h2>
          <p className="mx-auto mt-3 max-w-md text-ink">Ten questions, twenty seconds each. Think you can beat your best?</p>
          <Link to="/play" className="btn btn-primary mt-6">
            Play now <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}
