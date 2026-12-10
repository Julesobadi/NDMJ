import { useEffect, useState } from 'react'
import type { IconName } from '../types'
import Icon from './Icon'
import Button from './Button'
import IconButton from './IconButton'

type DashboardData = {
  totalRecipes: number
  totalUsers: number
  totalReviews: number
  recentRecipes: { id: string; name: string; author: string; status: string }[]
  recentUsers: { id: string; name: string; joined: string | null; role: string }[]
  recentComments: { id: string; author: string; recipeName: string; rating: number; text: string; createdAt: string | null }[]
  updatedAt: string
}

type AdminPageProps = {
  adminName: string
  onOpenMainPage: () => void
  onSignOut: () => void | Promise<void>
  storyData?: DashboardData
  storyMode?: 'loading' | 'error'
}

export default function AdminPage({
  adminName,
  onOpenMainPage,
  onSignOut,
  storyData,
  storyMode,
}: AdminPageProps) {
  const [dark, setDark] = useState(false)
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Storybook supplies sample data; the normal app still uses MongoDB.
  const displayedDashboard = storyData ?? (storyMode ? null : dashboard)
  const displayedLoading = storyMode === 'loading' || (!storyData && !storyMode && loading)
  const displayedError = storyMode === 'error'
    ? 'Could not load dashboard data.'
    : storyData || storyMode ? '' : error

  useEffect(() => {
    if (storyData || storyMode) return

    const controller = new AbortController()
    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')
        const response = await fetch('/api/admin/dashboard', {
          credentials: 'include',
          signal: controller.signal,
        })
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            throw new Error('Administrator access required. Please sign in again.')
          }
          throw new Error('Could not load dashboard data.')
        }
        const result = await response.json() as DashboardData
        if (!controller.signal.aborted) setDashboard(result)
      } catch (caught) {
        if (!controller.signal.aborted) {
          setError(caught instanceof Error ? caught.message : 'Could not load dashboard.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void loadDashboard()
    return () => controller.abort()
  }, [storyData, storyMode])

  const stats: { label: string; value: string; note: string; icon: IconName; tone: string }[] = [
    { label: 'Total recipes', value: displayedDashboard?.totalRecipes.toLocaleString() ?? '—', note: 'Recipes saved in MongoDB', icon: 'chef', tone: 'bg-[var(--sage)] text-stone-800' },
    { label: 'Registered users', value: displayedDashboard?.totalUsers.toLocaleString() ?? '—', note: 'Registered accounts', icon: 'star', tone: 'bg-[#d8e1e8] text-stone-800' },
    { label: 'Reviews', value: displayedDashboard?.totalReviews.toLocaleString() ?? '—', note: 'Comments across all recipes', icon: 'comment', tone: 'bg-[#ead9c7] text-stone-800' },
    { label: 'Recent reviews', value: displayedDashboard ? String(displayedDashboard.recentComments.length) : '—', note: 'Latest review messages shown below', icon: 'star', tone: 'bg-[color-mix(in_srgb,var(--accent)_20%,var(--surface))] text-[var(--accent)]' },
  ]

  const sections: { title: string; description: string; icon: IconName; count: string; columns: string[]; rows: { id: string; cells: string[] }[] }[] = [
    {
      title: 'Manage recipes', description: 'Recent recipes saved by the community.', icon: 'chef',
      count: `${displayedDashboard?.totalRecipes.toLocaleString() ?? '—'} recipes`, columns: ['Recipe', 'Author', 'Status'],
      rows: displayedDashboard?.recentRecipes.map((item) => ({ id: item.id, cells: [item.name, item.author, item.status] })) ?? [],
    },
    {
      title: 'Manage users', description: 'Recently registered user accounts.', icon: 'star',
      count: `${displayedDashboard?.totalUsers.toLocaleString() ?? '—'} users`, columns: ['Member', 'Joined', 'Role'],
      rows: displayedDashboard?.recentUsers.map((item) => ({ id: item.id, cells: [item.name, item.joined ? new Date(item.joined).toLocaleDateString() : 'Unknown', item.role] })) ?? [],
    },
    {
      title: 'Recent reviews', description: 'Latest community reviews with their full comments.', icon: 'comment',
      count: `${displayedDashboard?.totalReviews.toLocaleString() ?? '—'} comments`, columns: ['Comment by', 'Recipe', 'Rating'],
      rows: displayedDashboard?.recentComments.map((item) => ({ id: `${item.id}-${item.createdAt ?? ''}-${item.author}`, cells: [item.author, item.recipeName, `${item.rating}/5`] })) ?? [],
    },
  ]

  return (
    <div className={dark ? 'dark' : ''}>
      <main className="min-h-screen bg-[var(--paper)] pb-28 text-[var(--ink)] transition-colors">
        <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_90%,transparent)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-[90rem] items-center gap-3 px-5 py-4 lg:px-10">
            <div className="flex items-center gap-2.5 font-semibold tracking-tight">
              <span className="grid size-10 place-items-center rounded-full bg-[var(--ink)] text-[var(--paper)]"><Icon name="chef" /></span>
              <span className="hidden sm:block">THE HAPPY PLATE</span>
            </div>
            <span className="hidden h-6 w-px bg-[var(--line)] sm:block" />
            <span className="rounded-full bg-[var(--sage)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-stone-800">Admin</span>
            <div className="ml-auto flex items-center gap-2">
              <IconButton icon={dark ? 'sun' : 'moon'} label="Toggle color theme" onClick={() => setDark(!dark)} />
              <Button variant="secondary" onClick={onOpenMainPage} className="px-4">Main page</Button>
              <Button variant="secondary" onClick={() => { void onSignOut() }} className="px-4">
                <span className="rotate-180"><Icon name="arrow" size={17} /></span>
                <span className="hidden sm:inline">Sign out</span><span className="sm:hidden">Exit</span>
              </Button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[90rem] px-5 pt-10 lg:px-10 lg:pt-14">
          <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                <Icon name="star" size={17} />Admin displayedDashboard
              </div>
              <h1 className="font-serif text-5xl leading-[1.05] sm:text-6xl">Welcome back, {adminName}.</h1>
              <p className="mt-4 max-w-2xl text-lg text-[var(--subtle)]">A simple overview of your community and the items that may need your attention.</p>
            </div>
            <div className="text-sm text-[var(--subtle)]">
              {displayedLoading ? 'Loading displayedDashboard...' : displayedDashboard ? `Updated ${new Date(displayedDashboard.updatedAt).toLocaleString()}` : 'No data'}
            </div>
          </section>

          {displayedError && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{displayedError}</p>}

          <section className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className={`grid size-11 place-items-center rounded-2xl ${stat.tone}`}><Icon name={stat.icon} size={20} /></div>
                  <span className="text-xs font-semibold text-[var(--subtle)]">All time</span>
                </div>
                <div className="mt-7 font-serif text-4xl">{stat.value}</div>
                <div className="mt-1 text-sm font-semibold">{stat.label}</div>
                <div className="mt-3 text-xs text-[var(--subtle)]">{stat.note}</div>
              </article>
            ))}
          </section>

          <section className="mt-8 rounded-[2rem] bg-[var(--ink)] p-6 text-[var(--paper)] sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--accent)] text-white"><Icon name="star" /></span>
                <div>
                  <div className="font-serif text-2xl">Community feedback</div>
                  <p className="mt-1 text-sm text-[var(--paper)]/65">Read the latest community reviews below.</p>
                </div>
              </div>
              <span className="w-fit rounded-full border border-[var(--paper)]/20 px-4 py-2 text-xs font-semibold text-[var(--paper)]/70">Read-only displayedDashboard</span>
            </div>
          </section>

          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            {sections.map((section) => (
              <section key={section.title} className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)]">
                <div className="border-b border-[var(--line)] p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-10 place-items-center rounded-2xl bg-[var(--muted)] text-[var(--ink)]"><Icon name={section.icon} size={19} /></span>
                    <span className="rounded-full bg-[var(--muted)] px-3 py-1.5 text-xs font-semibold text-[var(--subtle)]">{section.count}</span>
                  </div>
                  <h2 className="mt-5 font-serif text-2xl">{section.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--subtle)]">{section.description}</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
                    <thead><tr className="text-xs uppercase tracking-[0.1em] text-[var(--subtle)]">
                      {section.columns.map((column) => <th key={column} className="px-5 py-3 font-semibold">{column}</th>)}
                      <th className="w-12 px-3 py-3"><span className="sr-only">Actions</span></th>
                    </tr></thead>
                    <tbody>
                      {section.rows.map((row) => (
                        <tr key={row.id} className="border-t border-[var(--line)]">
                          <td className="px-5 py-4 font-semibold">{row.cells[0]}</td>
                          <td className="px-5 py-4 text-[var(--subtle)]">{row.cells[1]}</td>
                          <td className="px-5 py-4"><span className="inline-flex rounded-full bg-[var(--muted)] px-2.5 py-1 text-xs font-semibold text-[var(--subtle)]">{row.cells[2]}</span></td>
                          <td className="px-3 py-4"><button type="button" disabled aria-label={`Actions for ${row.cells[0]}`} className="grid size-8 place-items-center rounded-full text-[var(--subtle)] opacity-60"><Icon name="sliders" size={18} /></button></td>
                        </tr>
                      ))}
                      {!section.rows.length && <tr className="border-t border-[var(--line)]"><td colSpan={4} className="px-5 py-5 text-sm text-[var(--subtle)]">{displayedLoading ? 'Loading records...' : 'No records available.'}</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-[var(--line)] p-4">
                  <button type="button" disabled className="flex w-full items-center justify-center gap-2 rounded-full py-2 text-sm font-semibold text-[var(--subtle)] opacity-60">View all <Icon name="arrow" size={16} /></button>
                </div>
              </section>
            ))}
          </div>

          <section className="mt-8 rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
            <h2 className="font-serif text-2xl">Review messages</h2>
            <p className="mt-2 text-sm text-[var(--subtle)]">
              Full text of the five most recent recipe reviews from MongoDB.
            </p>
            <div className="mt-6 space-y-4">
              {displayedDashboard?.recentComments.map((comment) => (
                <article key={`${comment.id}-${comment.createdAt ?? ''}-${comment.recipeName}`} className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold">{comment.author}</div>
                    <span className="rounded-full bg-[var(--muted)] px-3 py-1 text-xs font-semibold text-[var(--subtle)]">
                      {comment.rating}/5 stars
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[var(--subtle)]">
                    On {comment.recipeName}
                    {comment.createdAt ? ` · ${new Date(comment.createdAt).toLocaleDateString()}` : ''}
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{comment.text}</p>
                </article>
              ))}
              {!displayedDashboard?.recentComments.length && (
                <p className="text-sm text-[var(--subtle)]">
                  {displayedLoading ? 'Loading reviews...' : displayedError ? 'Could not load reviews.' : 'No recipe reviews have been posted yet.'}
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
