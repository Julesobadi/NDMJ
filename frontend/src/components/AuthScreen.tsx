import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { fallbackRecipeImage } from '../api'
import Icon from './Icon'
import Button from './Button'

export default function AuthScreen({
  onEnter,
  onGuest,
}: {
  onEnter: (userId: string, role: 'user' | 'admin', name: string) => void
  onGuest: () => void
}) {
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const authError = new URLSearchParams(window.location.search).get('authError')
    if (!authError) return

    const messages: Record<string, string> = {
      social_login_failed: 'Social login was cancelled or could not be completed.',
      session_failed: 'Signed in successfully, but the session could not be created.',
    }
    setFormError(messages[authError] || 'Authentication failed.')
    window.history.replaceState({}, '', window.location.pathname)
  }, [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setFormError(null)
    setNotice(null)
    setSubmitting(true)

    try {
      const response = await fetch(`/api/auth/${mode === 'signup' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          password: form.get('password'),
        }),
      })
      const result = await response.json() as {
        error?: string
        message?: string
        user?: { id: string; name: string; role?: 'user' | 'admin' }
      }

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Authentication failed.')
      }

      if (mode === 'signup') {
        setNotice(result.message || 'Account created. You can now sign in.')
        setMode('login')
        return
      }

      if (!result.user?.id) {
        throw new Error('Login response did not include a user ID.')
      }
      onEnter(
        result.user.id,
        result.user.role === 'admin' ? 'admin' : 'user',
        result.user.name,
      )
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not reach the backend.')
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[var(--paper)] px-5 pb-32 pt-36 text-[var(--ink)]">
      <header className="fixed inset-0 overflow-hidden">
        <img
          src={fallbackRecipeImage}
          alt="Fresh dishes shared by The Happy Plate community"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 flex items-start justify-center bg-gradient-to-b from-black/65 via-black/35 to-black/70 px-6 pt-8 text-white">
          <div className="text-center">
            <div className="flex items-center justify-center gap-4 text-lg font-semibold tracking-[0.14em]">
              <span className="grid size-14 place-items-center rounded-full bg-white text-stone-900 shadow-lg">
                <Icon name="chef" size={25} />
              </span>
              THE HAPPY PLATE
            </div>
            <div className="mt-3 font-serif text-xl text-white/85">
              Recipes worth gathering around.
            </div>
          </div>
        </div>
      </header>
      <section className="relative z-10 flex w-full justify-center">
        <div className="w-full max-w-lg rounded-[2rem] border border-white/70 bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] p-7 shadow-2xl shadow-black/25 backdrop-blur-xl sm:p-10">
          <div className="grid grid-cols-2 rounded-full bg-[var(--muted)] p-1">
            <button
              onClick={() => setMode("login")}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${mode === "login" ? "bg-[var(--surface)] shadow-sm" : "text-[var(--subtle)]"}`}
            >
              Sign in
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${mode === "signup" ? "bg-[var(--surface)] shadow-sm" : "text-[var(--subtle)]"}`}
            >
              Create account
            </button>
          </div>
          <div className="mt-8 text-center font-serif text-4xl">
            {mode === "login" ? "Welcome back" : "Join the table"}
          </div>
          <div className="mt-3 text-center text-[var(--subtle)]">
            {mode === "login"
              ? "Sign in to discover and share recipes."
              : "Create an account and save what inspires you."}
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => { window.location.assign('/api/auth/google') }}
            >
              <span className="grid size-5 place-items-center rounded-full bg-white font-bold text-blue-600">G</span>
              Google
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => { window.location.assign('/api/auth/facebook') }}
            >
              <span className="grid size-5 place-items-center rounded-full bg-blue-600 font-serif font-bold text-white">f</span>
              Facebook
            </Button>
          </div>
          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-[var(--subtle)]">
            <span className="h-px flex-1 bg-[var(--line)]" />
            or continue with email
            <span className="h-px flex-1 bg-[var(--line)]" />
          </div>
          <form onSubmit={submit} className="space-y-5">
            {mode === "signup" && (
              <label className="block text-sm font-medium">
                Your name
                <input
                  required
                  name="name"
                  autoComplete="name"
                  className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)]/70 px-4 py-3.5 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                />
              </label>
            )}
            <label className="block text-sm font-medium">
              Email address
              <input
                required
                name="email"
                type="email"
                autoComplete="email"
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)]/70 px-4 py-3.5 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              />
            </label>
            <label className="block text-sm font-medium">
              <span className="flex items-center justify-between">
                Password
                {mode === "login" && <button type="button" className="text-xs font-semibold text-[var(--accent)]">Forgot password?</button>}
              </span>
              <input
                required
                type="password"
                name="password"
                minLength={mode === 'signup' ? 8 : undefined}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)]/70 px-4 py-3.5 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              />
            </label>
            {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
            {notice && <p role="status" className="text-sm text-green-800">{notice}</p>}
            <Button type="submit" className="w-full py-3.5">
              {submitting
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
              <Icon name="arrow" />
            </Button>
          </form>
          <button
            onClick={onGuest}
            className="mt-6 flex w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--paper)]/50 px-5 py-4 text-left transition hover:border-[var(--subtle)]"
          >
            <span><span className="block text-sm font-semibold text-[var(--ink)]">Just looking around?</span><span className="mt-0.5 block text-xs text-[var(--subtle)]">Browse recipes without an account</span></span>
            <Icon name="arrow" size={18} />
          </button>
        </div>
      </section>
    </main>
  )
}
