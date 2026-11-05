import { Link } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'

const navClass =
  'inline-flex min-h-11 items-center justify-center rounded-card px-2.5 font-display text-base font-bold text-ink no-underline hover:bg-line sm:px-4 sm:text-lg'

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/play', label: 'Play' },
  { to: '/daily', label: 'Daily' },
  { to: '/endless', label: 'Endless' },
  { to: '/stream', label: 'Stream' },
  { to: '/account', label: 'Account' },
] as const

export function SiteHeader() {
  return (
    <header className="border-b-2 border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-0 px-4 py-2 sm:px-6">
        <Link to="/" className="flex min-h-11 items-center gap-2 no-underline" aria-label="myBusiness Trivia home">
          <span className="grid size-9 place-items-center rounded-card border-2 border-ink bg-accent text-accent-ink">
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-extrabold text-ink">myBusiness Trivia</span>
        </Link>
        <nav aria-label="Main" className="grid w-full grid-cols-3 gap-1 sm:flex sm:w-auto sm:gap-0.5">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={navClass}
              activeOptions={{ exact: item.to === '/' }}
              activeProps={{ className: `${navClass} bg-sun` }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="m-0 font-display text-lg font-bold text-ink">myBusiness Trivia</p>
        <p className="m-0">© {new Date().getFullYear()} myBusiness. Questions are for fun, so play on.</p>
      </div>
    </footer>
  )
}
