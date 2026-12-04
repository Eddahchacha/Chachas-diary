'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { DiaryEntry, MOOD_OPTIONS } from '@/types/diary'
import { PlushFlower, PearlBead } from '@/components/PlushDecorations'

export default function EntryDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [entry, setEntry] = useState<DiaryEntry | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadEntry() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.replace('/login')
        return
      }

      const { data, error: fetchError } = await supabase
        .from('entries')
        .select('*')
        .eq('id', params.id)
        .single()

      if (fetchError || !data) {
        setError('Entry not found.')
      } else {
        const loaded = data as DiaryEntry
        setEntry(loaded)
        setTitle(loaded.title)
        setContent(loaded.content ?? '')
        setMood(loaded.mood ?? '')
      }

      setLoading(false)
    }

    if (params.id) {
      loadEntry()
    }
  }, [params.id, router])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!entry) return
    setSaving(true)
    setError('')

    const { data, error: updateError } = await supabase
      .from('entries')
      .update({
        title: title.trim(),
        content: content.trim() || null,
        mood: mood || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', entry.id)
      .select()
      .single()

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
    } else {
      setEntry(data as DiaryEntry)
      setIsEditing(false)
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!entry) return
    if (!confirm('Delete this diary entry? This cannot be undone.')) return

    const { error: deleteError } = await supabase
      .from('entries')
      .delete()
      .eq('id', entry.id)

    if (deleteError) {
      setError(deleteError.message)
    } else {
      router.push('/dashboard')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="plush-card rounded-3xl px-7 py-5 flex items-center gap-3 text-[#5C3D2E] font-medium">
          <PlushFlower variant="mocha-cream" size="sm" />
          <span>Loading entry...</span>
        </div>
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="plush-card-fuzzy rounded-3xl p-8 text-center">
          <p className="text-[#4B3022] font-medium mb-4">{error || 'Entry not found.'}</p>
          <Link href="/dashboard" className="text-[#6C4B39] font-semibold hover:underline text-sm">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen overflow-x-hidden pb-12">
      <header className="border-b border-[#DCC7B4]/70 bg-[#FAF2E8]/85 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#6C4B39] hover:text-[#3B251B] transition"
          >
            ← Back
          </Link>

          {isEditing ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setTitle(entry.title)
                  setContent(entry.content ?? '')
                  setMood(entry.mood ?? '')
                }}
                className="text-sm text-[#7E5D4B] hover:text-[#3B251B] transition"
              >
                Cancel
              </button>
              <button
                form="edit-entry-form"
                type="submit"
                disabled={saving}
                className="teddy-btn text-sm font-semibold px-4 py-1.5 rounded-full transition disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-sm font-medium text-[#5F4233] hover:text-[#3B251B] bg-[#F2E5D6] hover:bg-[#E8D5C1] border border-[#D4BCA6] px-3 py-1.5 rounded-full transition"
              >
                ✏️ Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="text-sm font-medium text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-full transition"
              >
                🗑️ Delete
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 sm:pt-8">
        <div className="plush-card-fuzzy rounded-3xl p-5 sm:p-8 relative">
          <div className="hidden sm:block absolute -top-5 -right-5">
            <PlushFlower variant="gingham-mocha" size="sm" rotate={-12} />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-5 text-sm">
              {error}
            </div>
          )}

          {isEditing ? (
            <form id="edit-entry-form" onSubmit={handleUpdate} className="space-y-6">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full paper-surface rounded-2xl px-4 py-3 font-serif text-xl sm:text-2xl font-bold text-[#3B251B] placeholder-[#B69F8E] focus:outline-none focus:ring-2 focus:ring-[#A88267]"
              />

              <div>
                <p className="text-xs font-semibold text-[#785A49] mb-2.5">Mood</p>
                <div className="flex flex-wrap gap-2">
                  {MOOD_OPTIONS.map(({ emoji, label }) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setMood(mood === emoji ? '' : emoji)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition ${
                        mood === emoji
                          ? 'teddy-btn font-semibold'
                          : 'bg-[#FAF2E8] text-[#5F4233] border border-[#DFC9B4] hover:bg-[#EFE0CF]'
                      }`}
                    >
                      <span className="text-base">{emoji}</span>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={12}
                placeholder="Write your thoughts..."
                className="w-full paper-surface rounded-2xl p-4 sm:p-5 text-[#3B251B] placeholder-[#B69F8E] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#A88267] resize-y"
              />
            </form>
          ) : (
            <article className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#876552] uppercase tracking-wider">
                  {new Date(entry.created_at).toLocaleString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
                <PearlBead size="sm" />
              </div>

              <div className="gingham-ribbon h-1.5 w-24 rounded-full opacity-80" />

              <div className="flex items-center gap-3">
                {entry.mood && <span className="text-3xl">{entry.mood}</span>}
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B251B]">
                  {entry.title}
                </h2>
              </div>

              <div className="paper-surface rounded-2xl p-5 sm:p-6 text-[#3B251B] leading-relaxed whitespace-pre-wrap min-h-[160px]">
                {entry.content || (
                  <span className="text-[#9E8472] italic">
                    No details written for this entry.
                  </span>
                )}
              </div>
            </article>
          )}
        </div>
      </main>
    </div>
  )
}
