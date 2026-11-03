import { Bot, Crown, MessageCircle, Play, RotateCcw, SkipForward, Square, Timer, Users, Wifi, WifiOff } from 'lucide-react'
import { LETTERS, REVEAL_MS, useStreamGame } from '#/lib/useStreamGame'
import type { Player, StreamConfig } from '#/lib/useStreamGame'

type Variant = 'page' | 'overlay'

export function StreamGame({
  config,
  variant,
  transparent = false,
  onExit,
  exitLabel = 'New setup',
}: {
  config: StreamConfig
  variant: Variant
  transparent?: boolean
  onExit: () => void
  exitLabel?: string
}) {
  const game = useStreamGame(config)
  const overlay = variant === 'overlay'
  const textMain = overlay ? 'text-paper' : 'text-ink'
  const textSub = overlay ? 'text-paper/80' : 'text-muted'
  const total = game.rounds

  const wrapper = overlay
    ? `min-h-dvh px-4 py-5 sm:px-8 sm:py-8 lg:px-14 lg:py-10 ${transparent ? 'bg-transparent' : 'bg-ink'} text-paper`
    : 'mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10'

  return (
    <section className={wrapper} aria-label="Twitch chat trivia">
      <div className={overlay ? 'mx-auto flex min-h-[calc(100dvh-5rem)] max-w-[1700px] flex-col gap-5' : 'flex flex-col gap-5'}>
        <TopBar
          status={game.status}
          channel={config.channel}
          playerCount={game.playerCount}
          phase={game.phase}
          round={game.round}
          total={total}
          overlay={overlay}
        />

        {game.phase === 'lobby' && (
          <Lobby game={game} config={config} overlay={overlay} textMain={textMain} textSub={textSub} onExit={onExit} exitLabel={exitLabel} />
        )}
        {game.phase === 'question' && game.question && (
          <QuestionView game={game} overlay={overlay} textMain={textMain} textSub={textSub} />
        )}
        {game.phase === 'reveal' && game.question && game.reveal && (
          <RevealView game={game} overlay={overlay} textMain={textMain} textSub={textSub} />
        )}
        {game.phase === 'final' && (
          <FinalView
            game={game}
            total={total}
            overlay={overlay}
            textMain={textMain}
            textSub={textSub}
            onExit={onExit}
            exitLabel={exitLabel}
          />
        )}

        {(game.phase === 'question' || game.phase === 'reveal') && (
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
            <button type="button" onClick={game.skip} className="btn btn-ghost">
              <SkipForward size={20} aria-hidden="true" /> {game.phase === 'question' ? 'Skip to answer' : 'Next now'}
            </button>
            <button type="button" onClick={game.end} className="btn btn-ghost">
              <Square size={18} aria-hidden="true" /> End game
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

type GameState = ReturnType<typeof useStreamGame>

function TopBar({
  status,
  channel,
  playerCount,
  phase,
  round,
  total,
  overlay,
}: {
  status: GameState['status']
  channel: string
  playerCount: number
  phase: GameState['phase']
  round: number
  total: number
  overlay: boolean
}) {
  const label =
    status === 'connected'
      ? `Connected to #${channel}`
      : status === 'connecting'
        ? `Connecting to #${channel}…`
        : status === 'disconnected'
          ? 'Disconnected, retrying…'
          : 'Demo mode (no Twitch chat)'
  const dot = status === 'connected' ? 'bg-correct' : status === 'disconnected' ? 'bg-incorrect' : 'bg-sun'
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-ink">
      <span role="status" className="inline-flex min-h-9 items-center gap-2 rounded-card border-2 border-line bg-card px-3">
        <span className={`size-2.5 rounded-full ${dot}`} aria-hidden="true" />
        {status === 'disconnected' ? <WifiOff size={16} aria-hidden="true" /> : <Wifi size={16} aria-hidden="true" />}
        {label}
      </span>
      <span className="inline-flex min-h-9 items-center gap-2 rounded-card border-2 border-line bg-card px-3">
        <Users size={16} aria-hidden="true" /> {playerCount} {playerCount === 1 ? 'player' : 'players'}
      </span>
      {(phase === 'question' || phase === 'reveal') && (
        <span className="inline-flex min-h-9 items-center rounded-card bg-sun px-3">
          Question {round + 1} of {total}
        </span>
      )}
      {overlay && <span className="ml-auto text-paper/80">myBusiness Trivia</span>}
    </div>
  )
}

function Lobby({
  game,
  config,
  overlay,
  textMain,
  textSub,
  onExit,
  exitLabel,
}: {
  game: GameState
  config: StreamConfig
  overlay: boolean
  textMain: string
  textSub: string
  onExit: () => void
  exitLabel: string
}) {
  const names = game.players
  return (
    <div className="flex flex-1 flex-col gap-6">
      <div>
        <h1 className={`text-5xl font-extrabold text-balance sm:text-6xl ${overlay ? 'lg:text-8xl' : 'lg:text-7xl'} ${textMain}`}>
          Type <span className="rounded-card bg-accent px-3 text-accent-ink">!join</span> in chat to play
        </h1>
        <p className={`mt-4 text-lg sm:text-2xl ${textSub}`}>
          {config.channel ? (
            <>
              Chat at <strong className={textMain}>twitch.tv/{config.channel}</strong>
            </>
          ) : (
            'Demo mode: the test bots are joining now.'
          )}
          {' '}
          · {config.rounds} questions · {config.seconds}s each · answer with A, B, C or D
        </p>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
          <Users size={24} aria-hidden="true" /> Players ({names.length})
        </h2>
        {names.length === 0 ? (
          <p className="m-0 mt-3 flex items-center gap-2 text-muted">
            <MessageCircle size={18} aria-hidden="true" /> Waiting for the first viewer to type !join…
          </p>
        ) : (
          <ul
            className="m-0 mt-4 flex max-h-[40vh] list-none flex-wrap gap-2 overflow-y-auto p-0"
            aria-live="polite"
            aria-label="Joined players"
          >
            {names.map((p) => (
              <li key={p.id} className="chip">
                {p.bot ? <Bot size={14} aria-hidden="true" /> : null}
                {p.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={game.startGame} disabled={names.length === 0} className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50">
          <Play size={20} aria-hidden="true" /> Start game
        </button>
        <button type="button" onClick={onExit} className="btn btn-ghost">
          {exitLabel}
        </button>
        {names.length === 0 && <span className={`text-sm font-bold ${textSub}`}>Start unlocks when someone joins.</span>}
      </div>
    </div>
  )
}

function CountdownBar({ game, overlay }: { game: GameState; overlay: boolean }) {
  const secs = Math.ceil(game.msLeft / 1000)
  const low = secs <= 5
  return (
    <div className="flex items-center gap-3">
      <div
        role="timer"
        aria-label={`${secs} seconds left`}
        className={`inline-flex min-w-24 items-center justify-center gap-2 rounded-card border-2 px-4 py-1 font-display font-extrabold tabular-nums ${
          overlay ? 'text-4xl lg:text-5xl' : 'text-3xl'
        } ${low ? 'border-accent bg-accent text-accent-ink' : 'border-ink bg-card text-ink'}`}
      >
        <Timer size={overlay ? 28 : 22} aria-hidden="true" /> {secs}
      </div>
      <div className="h-4 flex-1 overflow-hidden rounded-card bg-line" aria-hidden="true">
        <div className={`h-full ${low ? 'bg-accent' : 'bg-ink'}`} style={{ width: `${Math.min(100, (game.msLeft / game.totalMs) * 100)}%` }} />
      </div>
    </div>
  )
}

function QuestionView({ game, overlay, textMain, textSub }: { game: GameState; overlay: boolean; textMain: string; textSub: string }) {
  const q = game.question
  if (!q) return null
  const pct = game.playerCount ? (game.answeredCount / game.playerCount) * 100 : 0
  return (
    <div className="flex flex-col gap-5">
      <div className="card p-5 sm:p-8">
        <CountdownBar game={game} overlay={overlay} />
        <h1 className={`mt-5 text-3xl font-bold text-balance sm:text-4xl ${overlay ? 'lg:text-6xl' : 'lg:text-5xl'}`}>{q.prompt}</h1>
      </div>

      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
        {q.options.map((o, i) => (
          <li key={o} className="card flex items-center gap-4 p-4 sm:p-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-card bg-accent font-display text-3xl font-extrabold text-accent-ink">
              {LETTERS[i]}
            </span>
            <span className={`font-bold ${overlay ? 'text-2xl lg:text-4xl' : 'text-xl sm:text-2xl'}`}>{o}</span>
          </li>
        ))}
      </ul>

      <div>
        <div className={`mb-2 flex items-center justify-between gap-2 font-extrabold ${overlay ? 'text-xl lg:text-2xl' : 'text-base'} ${textMain}`}>
          <span className="inline-flex items-center gap-2">
            <MessageCircle size={20} aria-hidden="true" />
            {game.answeredCount} of {game.playerCount} answered
          </span>
          <span className={`font-bold ${textSub}`}>Type A, B, C or D in chat</span>
        </div>
        <div
          className="h-5 overflow-hidden rounded-card bg-line"
          role="progressbar"
          aria-label="Players who have answered"
          aria-valuemin={0}
          aria-valuemax={game.playerCount}
          aria-valuenow={game.answeredCount}
        >
          <div className="h-full bg-sun transition-[width] duration-200" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}

function Leaderboard({ rows, title, showGain, overlay }: { rows: Player[]; title: string; showGain: boolean; overlay: boolean }) {
  return (
    <div className="card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
        <Crown size={22} aria-hidden="true" /> {title}
      </h2>
      {rows.length === 0 ? (
        <p className="m-0 mt-3 text-muted">No players yet.</p>
      ) : (
        <ol className="m-0 mt-3 grid list-none gap-2 p-0">
          {rows.map((p, i) => (
            <li
              key={p.id}
              className={`flex items-center gap-3 rounded-card border-2 border-line bg-paper px-3 py-2 ${overlay ? 'text-xl lg:text-2xl' : 'text-base sm:text-lg'}`}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-card bg-ink font-display text-base font-extrabold text-paper">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
              {showGain && p.gain > 0 && <span className="font-extrabold text-correct">+{p.gain}</span>}
              <span className="font-display text-xl font-extrabold tabular-nums">{p.score.toLocaleString()}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

function RevealView({ game, overlay, textMain, textSub }: { game: GameState; overlay: boolean; textMain: string; textSub: string }) {
  const q = game.question
  const reveal = game.reveal
  if (!q || !reveal) return null
  const answered = Math.max(1, reveal.answered)
  const secs = Math.max(0, Math.ceil(game.msLeft / 1000))
  return (
    <div className="flex flex-col gap-5">
      <div className="card p-5 sm:p-8">
        <h1 className={`text-2xl font-bold text-balance sm:text-3xl ${overlay ? 'lg:text-5xl' : 'lg:text-4xl'}`}>{q.prompt}</h1>
        <p className="m-0 mt-2 font-bold text-correct">
          Answer: {LETTERS[reveal.correctIndex]}. {q.options[reveal.correctIndex]}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-1">
          {q.options.map((o, i) => {
            const right = i === reveal.correctIndex
            const count = reveal.counts[i]
            const pct = Math.round((count / answered) * 100)
            return (
              <li
                key={o}
                className={`rounded-card border-2 p-4 ${right ? 'border-correct bg-correct-soft' : 'border-line bg-card'}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-card font-display text-2xl font-extrabold ${
                      right ? 'bg-correct text-card' : 'bg-paper text-ink'
                    }`}
                  >
                    {LETTERS[i]}
                  </span>
                  <span className={`flex-1 font-bold ${overlay ? 'text-xl lg:text-3xl' : 'text-lg sm:text-xl'}`}>
                    {o}
                    {right && <span className="sr-only"> (correct answer)</span>}
                  </span>
                  <span className="font-display text-xl font-extrabold tabular-nums">{count}</span>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded-card bg-line" aria-hidden="true">
                  <div className={`h-full ${right ? 'bg-correct' : 'bg-muted'}`} style={{ width: `${reveal.answered ? pct : 0}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
        <Leaderboard rows={reveal.board} title="Top 5" showGain overlay={overlay} />
      </div>

      <div>
        <p className={`m-0 mb-2 font-bold ${textSub}`}>
          <span className={textMain}>{reveal.answered}</span> answered · next question in {secs}s
        </p>
        <div className="h-3 overflow-hidden rounded-card bg-line" aria-hidden="true">
          <div className="h-full bg-ink" style={{ width: `${Math.min(100, (game.msLeft / REVEAL_MS) * 100)}%` }} />
        </div>
      </div>
    </div>
  )
}

function FinalView({
  game,
  total,
  overlay,
  textMain,
  textSub,
  onExit,
  exitLabel,
}: {
  game: GameState
  total: number
  overlay: boolean
  textMain: string
  textSub: string
  onExit: () => void
  exitLabel: string
}) {
  const top3 = game.players.slice(0, 3)
  const top10 = game.players.slice(0, 10)
  // Podium order: 2nd, 1st, 3rd.
  const podium = [top3[1], top3[0], top3[2]].map((p, slot) => ({ p, rank: [2, 1, 3][slot] })).filter((x) => x.p)
  const heights: Record<number, string> = { 1: 'h-32 sm:h-44', 2: 'h-24 sm:h-32', 3: 'h-16 sm:h-24' }
  const colors: Record<number, string> = { 1: 'bg-sun', 2: 'bg-card', 3: 'bg-accent' }

  return (
    <div className="flex flex-col gap-6">
      <h1 className={`text-5xl font-extrabold sm:text-6xl ${overlay ? 'lg:text-8xl' : 'lg:text-7xl'} ${textMain}`}>Final results</h1>

      {game.players.length === 0 ? (
        <div className="card p-6">
          <p className="m-0 text-lg">Nobody played this round. Start again and ask chat to type !join.</p>
        </div>
      ) : (
        <>
          <div className="flex items-end justify-center gap-2 sm:gap-4" role="group" aria-label="Podium">
            {podium.map(({ p, rank }) => (
              <div key={p.id} className="flex w-1/3 max-w-60 flex-col items-center text-center">
                {rank === 1 && <Crown size={overlay ? 44 : 32} className="text-sun" aria-hidden="true" />}
                <p className={`m-0 w-full truncate font-display font-extrabold ${overlay ? 'text-3xl' : 'text-xl sm:text-2xl'} ${textMain}`}>{p.name}</p>
                <p className={`m-0 mb-2 font-bold ${textSub}`}>{p.score.toLocaleString()} pts</p>
                <div
                  className={`grid w-full place-items-center rounded-card border-2 border-ink font-display text-4xl font-extrabold text-ink ${heights[rank]} ${colors[rank]}`}
                >
                  <span aria-label={`Place ${rank}`}>{rank}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="card p-5 sm:p-6">
            <h2 className="text-2xl font-bold sm:text-3xl">Top {Math.min(10, top10.length)}</h2>
            <ol className="m-0 mt-3 grid list-none gap-2 p-0">
              {top10.map((p, i) => (
                <li
                  key={p.id}
                  className={`flex items-center gap-3 rounded-card border-2 border-line bg-paper px-3 py-2 ${overlay ? 'text-xl lg:text-2xl' : 'text-base sm:text-lg'}`}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-card bg-ink font-display text-base font-extrabold text-paper">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
                  <span className="text-sm font-bold text-muted sm:text-base">
                    {p.correct}/{total} correct
                  </span>
                  <span className="font-display text-xl font-extrabold tabular-nums">{p.score.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={game.playAgain} className="btn btn-primary">
          <RotateCcw size={20} aria-hidden="true" /> Play again
        </button>
        <button type="button" onClick={onExit} className="btn btn-ghost">
          {exitLabel}
        </button>
      </div>
    </div>
  )
}
