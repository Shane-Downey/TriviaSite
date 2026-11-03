import { useEffect, useId, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Bot, Check, Copy, MonitorPlay, Play, Radio, Wifi, WifiOff } from 'lucide-react'
import { StreamGame } from '#/components/StreamGame'
import { CATEGORIES } from '#/lib/categories'
import { poolSize } from '#/lib/questions'
import { copyText } from '#/lib/clipboard'
import { createTwitchChat, isValidChannel, normalizeChannel } from '#/lib/twitchChat'
import type { ChatStatus } from '#/lib/twitchChat'
import { ROUND_OPTIONS, SECONDS_OPTIONS } from '#/lib/useStreamGame'
import type { StreamConfig } from '#/lib/useStreamGame'

const TITLE = 'Stream Lobby: myBusiness Trivia for Twitch chat'
const DESCRIPTION =
  'Host live trivia on your Twitch stream. Viewers join and answer by typing in chat, with a leaderboard and an OBS-ready overlay.'

export const Route = createFileRoute('/stream/')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  }),
  component: StreamSetup,
})

function Segmented<T extends number>({
  label,
  value,
  options,
  onChange,
  suffix = '',
}: {
  label: string
  value: T
  options: T[]
  onChange: (v: T) => void
  suffix?: string
}) {
  const id = useId()
  return (
    <div role="radiogroup" aria-labelledby={id}>
      <p id={id} className="m-0 mb-2 font-display text-xl font-bold">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={`chip min-w-16 cursor-pointer justify-center ${value === o ? 'border-ink bg-sun' : 'hover:border-ink'}`}
          >
            {o}
            {suffix}
          </button>
        ))}
      </div>
    </div>
  )
}

function StreamSetup() {
  const [channelInput, setChannelInput] = useState('')
  const [category, setCategory] = useState<StreamConfig['category']>('all')
  const [rounds, setRounds] = useState(10)
  const [seconds, setSeconds] = useState(20)
  const [bots, setBots] = useState(false)
  const [touched, setTouched] = useState(false)
  const [config, setConfig] = useState<StreamConfig | null>(null)
  const [origin, setOrigin] = useState('')
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle')

  const channel = normalizeChannel(channelInput)
  const channelValid = isValidChannel(channel)
  const hasChannel = channel.length > 0
  const error = !hasChannel
    ? bots
      ? ''
      : 'Enter your Twitch channel name, or turn on test bots.'
    : channelValid
      ? ''
      : 'Use 3 to 25 letters, numbers or underscores.'
  const canStart = hasChannel ? channelValid : bots
  const available = poolSize(category)

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  // Live connection check while the streamer fills in the form.
  const [preview, setPreview] = useState<{ status: ChatStatus; seen: number } | null>(null)
  useEffect(() => {
    if (config || !channelValid) {
      setPreview(null)
      return
    }
    let chat: ReturnType<typeof createTwitchChat> | undefined
    let seen = 0
    const timer = setTimeout(() => {
      chat = createTwitchChat(channel)
      chat.onStatus((status) => setPreview({ status, seen }))
      chat.onMessage(() => {
        seen++
        setPreview((p) => (p ? { ...p, seen } : p))
      })
    }, 600)
    return () => {
      clearTimeout(timer)
      chat?.close()
    }
  }, [channel, channelValid, config])

  const overlayUrl = (() => {
    const q = new URLSearchParams()
    if (channelValid) q.set('channel', channel)
    q.set('category', category)
    q.set('rounds', String(rounds))
    q.set('seconds', String(seconds))
    if (bots) q.set('bots', '1')
    return `${origin}/stream/overlay?${q.toString()}`
  })()

  function start(e: React.FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!canStart) return
    setConfig({ channel: channelValid ? channel : '', category, rounds, seconds, bots })
    window.scrollTo({ top: 0 })
  }

  async function copyUrl() {
    const ok = await copyText(overlayUrl)
    setCopied(ok ? 'ok' : 'fail')
    window.setTimeout(() => setCopied('idle'), 2500)
  }

  if (config) {
    return <StreamGame key={`${config.channel}-${config.rounds}-${config.seconds}`} config={config} variant="page" onExit={() => setConfig(null)} />
  }

  const connLabel = !hasChannel
    ? 'Enter a channel to check the connection'
    : !channelValid
      ? 'Channel name is not valid yet'
      : !preview || preview.status === 'connecting'
        ? 'Connecting…'
        : preview.status === 'connected'
          ? `Connected to #${channel}${preview.seen ? ` · ${preview.seen} chat messages seen` : ''}`
          : 'Disconnected, retrying…'
  const connDot =
    preview?.status === 'connected' ? 'bg-correct' : preview?.status === 'disconnected' ? 'bg-incorrect' : channelValid ? 'bg-sun' : 'bg-line'

  const showError = touched && error

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="stream-title">
      <p className="m-0 inline-flex items-center gap-2 rounded-card bg-sun px-3 py-1 text-sm font-extrabold">
        <Radio size={16} aria-hidden="true" /> For Twitch streamers
      </p>
      <h1 id="stream-title" className="mt-4 text-4xl font-extrabold text-balance sm:text-6xl">
        Stream Lobby
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Your viewers play by typing in Twitch chat. This page is the game host, so keep it open while you stream.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <form onSubmit={start} noValidate className="card grid gap-6 p-5 sm:p-6">
          <div>
            <label htmlFor="channel" className="mb-2 block font-display text-xl font-bold">
              Twitch channel
            </label>
            <div className="flex">
              <span className="grid min-h-12 place-items-center rounded-l-card border-2 border-r-0 border-line bg-paper px-3 font-bold text-muted">
                twitch.tv/
              </span>
              <input
                id="channel"
                name="channel"
                value={channelInput}
                onChange={(e) => setChannelInput(e.target.value)}
                onBlur={() => setTouched(true)}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="yourchannel"
                aria-invalid={Boolean(showError)}
                aria-describedby="channel-help"
                className="min-h-12 w-full min-w-0 rounded-r-card border-2 border-line bg-card px-3 text-lg font-bold text-ink placeholder:text-muted/60 hover:border-ink"
              />
            </div>
            <p id="channel-help" role={showError ? 'alert' : undefined} className={`m-0 mt-2 text-sm font-bold ${showError ? 'text-incorrect' : 'text-muted'}`}>
              {showError ? error : 'Letters, numbers and underscores, 3 to 25 characters.'}
            </p>
            <p className="m-0 mt-3 inline-flex items-center gap-2 rounded-card border-2 border-line bg-paper px-3 py-1.5 text-sm font-extrabold" role="status">
              <span className={`size-2.5 rounded-full ${connDot}`} aria-hidden="true" />
              {preview?.status === 'disconnected' ? <WifiOff size={16} aria-hidden="true" /> : <Wifi size={16} aria-hidden="true" />}
              {connLabel}
            </p>
          </div>

          <div>
            <label htmlFor="category" className="mb-2 block font-display text-xl font-bold">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as StreamConfig['category'])}
              className="min-h-12 w-full rounded-card border-2 border-line bg-card px-3 text-lg font-bold text-ink hover:border-ink"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {rounds > available && (
              <p className="m-0 mt-2 text-sm font-bold text-muted">
                This category has {available} questions, so some will repeat in a {rounds}-question game.
              </p>
            )}
          </div>

          <Segmented label="Rounds" value={rounds} options={ROUND_OPTIONS} onChange={setRounds} />
          <Segmented label="Seconds per question" value={seconds} options={SECONDS_OPTIONS} onChange={setSeconds} suffix="s" />

          <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-card border-2 border-line bg-paper p-3 hover:border-ink">
            <input
              type="checkbox"
              checked={bots}
              onChange={(e) => setBots(e.target.checked)}
              className="mt-0.5 size-6 shrink-0 cursor-pointer accent-accent"
            />
            <span>
              <span className="flex items-center gap-2 font-display text-xl font-bold">
                <Bot size={20} aria-hidden="true" /> Test with bots
              </span>
              <span className="block text-sm text-muted">
                Adds 12 simulated players that join and answer with random timing and accuracy. Handy for a preview without a live chat.
              </span>
            </span>
          </label>

          <div>
            <button type="submit" className="btn btn-primary w-full sm:w-auto" aria-disabled={!canStart && touched}>
              <Play size={20} aria-hidden="true" /> Start lobby
            </button>
          </div>
        </form>

        <div className="grid content-start gap-6">
          <div className="card p-5 sm:p-6">
            <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
            <ol className="m-0 mt-3 grid list-decimal gap-2 pl-5 text-muted marker:font-extrabold marker:text-ink">
              <li>Enter your channel and press Start lobby. This page reads your chat anonymously. It can’t post.</li>
              <li>
                Viewers type <strong className="text-ink">!join</strong>, then answer with <strong className="text-ink">A, B, C or D</strong> (or 1–4).
              </li>
              <li>Only a viewer’s first answer counts. Faster correct answers earn up to 100 bonus points.</li>
              <li>Leave this tab open, because it is the host. Nothing is stored on a server.</li>
            </ol>
          </div>

          <div className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
              <MonitorPlay size={24} aria-hidden="true" /> Streamer view
            </h2>
            <p className="m-0 mt-2 text-muted">
              Add this page as a <strong className="text-ink">Browser Source in OBS (1920x1080)</strong>. It opens straight into the lobby with
              your settings. To press Start, right-click the source and choose Interact.
            </p>
            <label htmlFor="overlay-url" className="mt-3 mb-1 block text-sm font-bold">
              Overlay URL
            </label>
            <input
              id="overlay-url"
              readOnly
              value={overlayUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="min-h-12 w-full rounded-card border-2 border-line bg-paper px-3 text-sm font-bold text-ink"
            />
            <button type="button" onClick={copyUrl} className="btn btn-ghost mt-3 w-full sm:w-auto">
              {copied === 'ok' ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
              {copied === 'ok' ? 'Copied!' : copied === 'fail' ? 'Copy failed, select and copy' : 'Copy overlay URL'}
            </button>
            <p className="m-0 mt-3 text-sm text-muted">
              Add <code className="font-bold text-ink">&amp;bg=transparent</code> for a see-through background.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
