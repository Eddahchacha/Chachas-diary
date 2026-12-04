'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { MOOD_OPTIONS } from '@/types/diary'

export default function NewEntryPage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.replace('/login')
    })
  }, [router])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.replace('/login')
      return
    }

    const { error: insertError } = await supabase.from('entries').insert({
      user_id: user.id,
      title: title.trim(),
      content: content.trim() || null,
      mood: mood || null,
    })

    if (insertError) {
      setError(insertError.message)
      setSaving(false)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="text-sm text-zinc-400 hover:text-white transition">
            ← Back
          </Link>
          <h1 className="text-base font-semibold">New Entry</h1>
          <button
            form="new-entry-form"
            type="submit"
            disabled={saving}
            className="bg-amber-400 hover:bg-amber-300 text-zinc-950 text-sm font-semibold px-4 py-1.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 sm:py-8">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 mb-5 text-sm">
            {error}
          </div>
        )}

        <form id="new-entry-form" onSubmit={handleSave} className="space-y-6">
          <p className="text-xs text-zinc-500">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Give your entry a title..."
            className="w-full bg-transparent text-2xl font-bold text-white placeholder-zinc-600 focus:outline-none"
          />

          <div>
            <p className="text-xs text-zinc-400 mb-2.5">How are you feeling?</p>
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
            placeholder="Write what happened today..."
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 text-zinc-200 placeholder-zinc-600 leading-relaxed focus:outline-none focus:border-amber-400 resize-y"
          />
        </form>
      </main>
    </div>
  )
}
