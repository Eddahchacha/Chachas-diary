'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { DiaryEntry, MOOD_OPTIONS } from '@/types/diary'
import { PlushFlower, PearlBead } from '@/components/PlushDecorations'
import { InstallAppButton } from '@/components/InstallAppButton'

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
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="plush-card rounded-3xl px-7 py-5 flex items-center gap-3 text-[#5C3D2E] font-medium">
          <PlushFlower variant="cream-gingham" size="sm" />
          <span>Loading your diary...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen overflow-x-hidden pb-12">
      {/* Cozy Cream Fleece Top Navigation */}
      <header className="border-b border-[#DCC7B4]/70 bg-[#FAF2E8]/85 backdrop-blur-md sticky top-0 z-20 shadow-[0_4px_16px_-8px_rgba(78,48,32,0.18)]">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full fur-mocha flex items-center justify-center shadow-sm shrink-0">
              <span className="text-sm">🧸</span>
            </div>
            <h1 className="font-serif text-lg sm:text-xl font-bold text-[#4B3022] truncate">
              Chacha&apos;s Diary
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-[#846452] truncate max-w-[160px]">
              {userEmail}
            </span>
            <InstallAppButton />
            <button
              onClick={handleSignOut}
              className="text-xs sm:text-sm font-medium text-[#6C4B39] hover:text-[#3B251B] bg-[#F2E5D6] hover:bg-[#E8D5C1] border border-[#D4BCA6] px-3 py-1.5 rounded-full transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 sm:pt-8 space-y-6">
        {/* Plush Hero Card with Teddy-Fur & Gingham Flowers */}
        <section className="plush-card-fuzzy rounded-3xl p-5 sm:p-7 relative overflow-hidden">
          <div className="absolute -top-4 -right-3 sm:top-2 sm:right-3 opacity-95">
            <PlushFlower variant="gingham-mocha" size="md" rotate={14} />
          </div>
          <div className="hidden sm:block absolute bottom-2 right-24 opacity-90">
            <PlushFlower variant="cream-gingham" size="sm" rotate={-16} />
          </div>
          <div className="hidden sm:block absolute top-4 right-28">
            <PearlBead size="sm" />
          </div>
          <div className="hidden sm:block absolute bottom-4 right-4">
            <PearlBead size="md" />
          </div>

          <div className="relative z-10 pr-16 sm:pr-32">
            <div className="gingham-ribbon h-2 w-20 rounded-full mb-3 opacity-85" />
            <p className="text-xs font-semibold text-[#876552] uppercase tracking-wider">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B251B] mt-1">
              Your Cozy Journal
            </h2>
            <p className="text-sm text-[#6E5040] mt-1">
              {entries.length === 0
                ? 'Save your first memory on soft cream pages.'
                : `${entries.length} ${entries.length === 1 ? 'memory' : 'memories'} tucked safely in the cloud.`}
            </p>

            <div className="mt-4">
              <Link
                href="/dashboard/new"
                className="inline-flex items-center gap-2 teddy-btn font-semibold text-sm px-5 py-2.5 rounded-2xl transition"
              >
                <span>✏️</span>
                <span>+ New Entry</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Search + Mood Filter */}
        <section className="plush-card rounded-3xl p-4 sm:p-5 space-y-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 Search entries by title or thought..."
            className="w-full paper-surface rounded-xl px-4 py-2.5 text-sm text-[#3B251B] placeholder-[#A78D7B] focus:outline-none focus:ring-2 focus:ring-[#A88267]"
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedMood('')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition shrink-0 ${
                selectedMood === ''
                  ? 'teddy-btn'
                  : 'bg-[#FAF2E8] text-[#6C4B39] hover:bg-[#EFE0CF] border border-[#DFC9B4]'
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
                className={`px-3 py-1 rounded-full text-base transition shrink-0 ${
                  selectedMood === emoji
                    ? 'bg-[#6C4B39] text-white ring-2 ring-[#C5A287] shadow-sm'
                    : 'bg-[#FAF2E8] hover:bg-[#EFE0CF] border border-[#DFC9B4]'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Entries List */}
        {filteredEntries.length === 0 ? (
          <div className="plush-card-fuzzy rounded-3xl text-center py-14 px-6 relative">
            <div className="flex items-center justify-center gap-3 mb-4">
              <PearlBead size="sm" />
              <PlushFlower variant="mocha-cream" size="md" rotate={-8} />
              <PearlBead size="sm" />
            </div>
            <p className="font-serif text-lg text-[#4B3022] font-semibold">
              {entries.length === 0 ? 'No diary entries yet' : 'No matching entries found'}
            </p>
            <p className="text-[#7E5D4B] text-sm mt-1">
              {entries.length === 0
                ? 'Tap "+ New Entry" above to write your first thought.'
                : 'Try clearing your search or mood filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredEntries.map((entry, idx) => (
              <Link
                key={entry.id}
                href={`/dashboard/entry/${entry.id}`}
                className="block plush-card rounded-3xl p-5 hover:-translate-y-0.5 hover:border-[#B68F72] transition group relative"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      {entry.mood && <span className="text-xl">{entry.mood}</span>}
                      <h3 className="font-serif font-bold text-lg text-[#3B251B] group-hover:text-[#6C4B39] truncate transition">
                        {entry.title}
                      </h3>
                    </div>
                    {entry.content && (
                      <p className="text-[#694B3B] text-sm line-clamp-2 leading-relaxed">
                        {entry.content}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-3">
                      <PearlBead size="sm" />
                      <p className="text-[#947561] text-xs font-medium">
                        {formatDate(entry.created_at)}
                      </p>
                    </div>
                  </div>

                  {entry.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.photo_url}
                      alt={entry.title}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[#DFC9B4] shadow-sm shrink-0"
                    />
                  ) : (
                    idx % 3 === 0 && (
                      <div className="hidden sm:block opacity-85 shrink-0">
                        <PlushFlower variant="beige-gingham" size="sm" rotate={10} />
                      </div>
                    )
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
