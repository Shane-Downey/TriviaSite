import { useEffect } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { StreamGame } from '#/components/StreamGame'
import { getCategory } from '#/lib/categories'
import { isValidChannel, normalizeChannel } from '#/lib/twitchChat'
import { ROUND_OPTIONS, SECONDS_OPTIONS } from '#/lib/useStreamGame'
import type { StreamConfig } from '#/lib/useStreamGame'

type Search = {
  channel?: string
  category?: string
  rounds?: number
  seconds?: number
  bots?: boolean
  bg?: string
}

export const Route = createFileRoute('/stream/overlay')({
  validateSearch: (s: Record<string, unknown>): Search => ({
    // The router may parse "12345" as a number or "1" as a number, so coerce everything.
    channel: s.channel === undefined ? undefined : String(s.channel),
    category: s.category === undefined ? undefined : String(s.category),
    rounds: s.rounds === undefined ? undefined : Number(s.rounds),
    seconds: s.seconds === undefined ? undefined : Number(s.seconds),
    bots: s.bots === true || s.bots === 1 || s.bots === '1' || s.bots === 'true' ? true : undefined,
    bg: s.bg === undefined ? undefined : String(s.bg),
  }),
  head: () => ({
    meta: [
      { title: 'Stream Overlay: myBusiness Trivia' },
      { name: 'description', content: 'OBS browser source for myBusiness Trivia on Twitch.' },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: Overlay,
})

function Overlay() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const channel = normalizeChannel(search.channel ?? '')
  const bots = Boolean(search.bots)
  const transparent = search.bg === 'transparent'

  const category = search.category === 'all' || !search.category ? 'all' : (getCategory(search.category)?.id ?? 'all')
  const rounds = ROUND_OPTIONS.includes(search.rounds ?? 0) ? (search.rounds as number) : 10
  const seconds = SECONDS_OPTIONS.includes(search.seconds ?? 0) ? (search.seconds as number) : 20

  // Make the page background match, so there is no white flash or margin around the overlay.
  useEffect(() => {
    const bg = transparent ? 'transparent' : 'var(--color-ink)'
    const prevBody = document.body.style.background
    const prevHtml = document.documentElement.style.background
    document.body.style.background = bg
    document.documentElement.style.background = bg
    return () => {
      document.body.style.background = prevBody
      document.documentElement.style.background = prevHtml
    }
  }, [transparent])

  const valid = isValidChannel(channel)
  if (!valid && !bots) {
    return (
      <section className="grid min-h-dvh place-items-center bg-ink px-6 text-center text-paper">
        <div className="max-w-xl">
          <h1 className="text-4xl font-extrabold sm:text-6xl">Add a channel to the URL</h1>
          <p className="mt-3 text-lg text-paper/80">
            This overlay needs <code className="font-bold">?channel=yourchannel</code> (3 to 25 letters, numbers or underscores). Build the full URL on the setup page.
          </p>
          <Link to="/stream" className="btn btn-primary mt-6">
            Open stream setup
          </Link>
        </div>
      </section>
    )
  }

  const config: StreamConfig = { channel: valid ? channel : '', category, rounds, seconds, bots }
  return (
    <StreamGame
      key={`${config.channel}-${category}-${rounds}-${seconds}-${bots}`}
      config={config}
      variant="overlay"
      transparent={transparent}
      exitLabel="Open setup"
      onExit={() => void navigate({ to: '/stream' })}
    />
  )
}
