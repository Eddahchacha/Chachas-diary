'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { DiaryEntry, MOOD_OPTIONS } from '@/types/diary'

export default function DashboardPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMood, setSelectedMood] = useState<string>('')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.replace('/login')
        return
      }

      setUserEmail(user.email ?? null)

      const { data, error: fetchError } = await supabase
        .from('entries')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) {
        setError(fetchError.message)
      } else {
        setEntries((data as DiaryEntry[]) || [])
      }

      setLoading(false)
    }

    loadDashboard()
  }, [router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const filteredEntries = entries.filter((entry) => {
    const matchesMood = selectedMood ? entry.mood === selectedMood : true
    const query = searchQuery.trim().toLowerCase()
    const matchesSearch = query
      ? entry.title.toLowerCase().includes(query) ||
        (entry.content ?? '').toLowerCase().includes(query)
      : true
    return matchesMood && matchesSearch
  })

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Loading your diary...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📔</span>
            <h1 className="text-lg font-bold text-amber-400">Chacha&apos;s Diary</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-zinc-500">{userEmail}</span>
            <button
              onClick={handleSignOut}
              className="text-sm text-zinc-400 hover:text-white transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <h2 className="text-2xl font-bold mt-1">Your Entries</h2>
          </div>

          <Link
            href="/dashboard/new"
            className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-xl transition shrink-0"
          >
            + New Entry
          </Link>
        </div>

        {/* Search + Mood Filter */}
        <div className="space-y-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries by title or content..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedMood('')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition shrink-0 ${
                selectedMood === ''
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              All ({entries.length})
            </button>
            {MOOD_OPTIONS.map(({ emoji, label }) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setSelectedMood(selectedMood === emoji ? '' : emoji)}
                title={label}
                className={`px-2.5 py-1 rounded-lg text-base transition shrink-0 ${
                  selectedMood === emoji
                    ? 'bg-amber-400/20 ring-1 ring-amber-400'
                    : 'bg-zinc-900 hover:bg-zinc-800 border border-zinc-800'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Entries List */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800/80 rounded-2xl">
            <div className="text-4xl mb-3">📝</div>
            <p className="text-zinc-300 font-medium">
              {entries.length === 0 ? 'No diary entries yet' : 'No matching entries found'}
            </p>
            <p className="text-zinc-500 text-sm mt-1">
              {entries.length === 0
                ? 'Tap "+ New Entry" to write your first thought.'
                : 'Try clearing your search or mood filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => (
              <Link
                key={entry.id}
                href={`/dashboard/entry/${entry.id}`}
                className="block bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 hover:border-amber-400/40 rounded-2xl p-5 transition"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  {entry.mood && <span className="text-xl">{entry.mood}</span>}
                  <h3 className="font-semibold text-white truncate">{entry.title}</h3>
                </div>
                {entry.content && (
                  <p className="text-zinc-400 text-sm line-clamp-2">{entry.content}</p>
                )}
                <p className="text-zinc-600 text-xs mt-3">{formatDate(entry.created_at)}</p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
