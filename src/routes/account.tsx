import { useState } from 'react'
import type { FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { LogIn, LogOut, UserRound } from 'lucide-react'
import { useAuth } from '#/lib/auth'
import { useHighScores } from '#/lib/storage'

export const Route = createFileRoute('/account')({
  head: () => ({ meta: [{ title: 'Account: myBusiness Trivia' }] }),
  component: Account,
})

type Mode = 'sign-in' | 'sign-up'

function Account() {
  const { client, user, configured, loading } = useAuth()
  const scores = useHighScores()
  const [mode, setMode] = useState<Mode>('sign-up')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!client) return
    setBusy(true)
    setMessage('')
    setError('')

    try {
      const response =
        mode === 'sign-up'
          ? await client.auth.signUp({ email, password })
          : await client.auth.signInWithPassword({ email, password })

      if (response.error) {
        setError(response.error.message)
      } else if (mode === 'sign-up' && !response.data.session) {
        setMessage('Check your email for a confirmation link, then sign in here.')
      } else {
        setMessage('You’re signed in. Your high scores will sync to this account.')
      }
    } catch {
      setError('Could not reach the account service. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    if (!client) return
    const { error: signOutError } = await client.auth.signOut()
    if (signOutError) setError(signOutError.message)
    else setMessage('You’re signed out. Guest scores remain on this device.')
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="account-title">
      <p className="m-0 inline-flex items-center gap-2 rounded-card bg-sun px-3 py-1 text-sm font-extrabold">
        <UserRound size={16} aria-hidden="true" /> Your trivia account
      </p>
      <h1 id="account-title" className="mt-4 text-4xl font-extrabold sm:text-6xl">
        Account
      </h1>

      {loading && (
        <div className="card mt-6 p-6" aria-busy="true">
          <p className="m-0 text-muted">Checking your account…</p>
        </div>
      )}

      {!loading && !configured && (
        <div className="card mt-6 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Accounts aren’t connected yet</h2>
          <p className="mb-0 mt-2 text-muted">
            Add the Supabase project URL and public anon key to the app environment, then apply the score-table schema.
            See the account setup section in the project README.
          </p>
        </div>
      )}

      {!loading && configured && user && (
        <div className="card mt-6 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">You’re signed in</h2>
          <p className="mt-2 text-muted">{user.email}</p>
          <p className="text-muted">
            {Object.keys(scores).length} saved best {Object.keys(scores).length === 1 ? 'score' : 'scores'} sync to this account.
          </p>
          <button type="button" onClick={signOut} className="btn btn-ghost mt-3" disabled={busy}>
            <LogOut size={20} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}

      {!loading && configured && !user && (
        <div className="card mt-6 p-6 sm:p-8">
          <div className="mb-6 flex rounded-card border-2 border-line bg-paper p-1" aria-label="Account action">
            <button
              type="button"
              onClick={() => {
                setMode('sign-up')
                setMessage('')
                setError('')
              }}
              aria-pressed={mode === 'sign-up'}
              className={`min-h-10 flex-1 rounded-card px-3 font-bold ${mode === 'sign-up' ? 'bg-sun text-ink' : 'text-muted'}`}
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('sign-in')
                setMessage('')
                setError('')
              }}
              aria-pressed={mode === 'sign-in'}
              className={`min-h-10 flex-1 rounded-card px-3 font-bold ${mode === 'sign-in' ? 'bg-sun text-ink' : 'text-muted'}`}
            >
              Sign in
            </button>
          </div>

          <form onSubmit={submit} className="grid gap-4">
            <label className="grid gap-1.5 font-bold" htmlFor="account-email">
              Email
              <input
                id="account-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-h-12 rounded-card border-2 border-line bg-card px-3 text-lg font-semibold hover:border-ink"
              />
            </label>
            <label className="grid gap-1.5 font-bold" htmlFor="account-password">
              Password
              <input
                id="account-password"
                type="password"
                autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-12 rounded-card border-2 border-line bg-card px-3 text-lg font-semibold hover:border-ink"
              />
            </label>
            {error && <p className="m-0 text-sm font-bold text-incorrect" role="alert">{error}</p>}
            {message && <p className="m-0 text-sm font-bold text-correct" role="status">{message}</p>}
            <button type="submit" className="btn btn-primary mt-2 w-full" disabled={busy}>
              {mode === 'sign-up' ? <UserRound size={20} aria-hidden="true" /> : <LogIn size={20} aria-hidden="true" />}
              {busy ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <p className="mb-0 mt-4 text-sm text-muted">Guest play stays available. Signing in syncs this device’s saved best scores.</p>
        </div>
      )}
    </section>
  )
}