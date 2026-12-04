'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { DiaryEntry, MOOD_OPTIONS } from '@/types/diary'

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
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Loading entry...
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-zinc-300 px-4">
        <p className="mb-4">{error || 'Entry not found.'}</p>
        <Link href="/dashboard" className="text-amber-400 hover:underline text-sm">
          ← Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="text-sm text-zinc-400 hover:text-white transition">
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
                className="text-sm text-zinc-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                form="edit-entry-form"
                type="submit"
                disabled={saving}
                className="bg-amber-400 hover:bg-amber-300 text-zinc-950 text-sm font-semibold px-4 py-1.5 rounded-lg transition disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-sm text-zinc-300 hover:text-amber-400 transition"
              >
                ✏️ Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="text-sm text-red-400 hover:text-red-300 transition"
              >
                🗑️ Delete
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 sm:py-8">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 mb-5 text-sm">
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
              className="w-full bg-transparent text-2xl font-bold text-white placeholder-zinc-600 focus:outline-none"
            />

            <div>
              <p className="text-xs text-zinc-400 mb-2.5">Mood</p>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map(({ emoji, label }) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setMood(mood === emoji ? '' : emoji)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm transition ${
                      mood === emoji
                        ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400'
                        : 'bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800'
                    }`}
                  >
                    <span className="text-lg">{emoji}</span>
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
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 text-zinc-200 placeholder-zinc-600 leading-relaxed focus:outline-none focus:border-amber-400 resize-y"
            />
          </form>
        ) : (
          <article className="space-y-6">
            <p className="text-xs text-zinc-500">
              {new Date(entry.created_at).toLocaleString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>

            <div className="flex items-center gap-3">
              {entry.mood && <span className="text-3xl">{entry.mood}</span>}
              <h2 className="text-2xl sm:text-3xl font-bold text-white">{entry.title}</h2>
            </div>

            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 sm:p-6 text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {entry.content || (
                <span className="text-zinc-500 italic">No details written for this entry.</span>
              )}
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
