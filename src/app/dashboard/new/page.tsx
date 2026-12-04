'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { MOOD_OPTIONS } from '@/types/diary'
import { PlushFlower, PearlBead } from '@/components/PlushDecorations'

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
    <div className="min-h-screen overflow-x-hidden pb-12">
      <header className="border-b border-[#DCC7B4]/70 bg-[#FAF2E8]/85 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#6C4B39] hover:text-[#3B251B] transition"
          >
            ← Back
          </Link>
          <h1 className="font-serif text-base font-bold text-[#4B3022]">New Entry</h1>
          <button
            form="new-entry-form"
            type="submit"
            disabled={saving}
            className="teddy-btn text-sm font-semibold px-4 py-1.5 rounded-full transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 sm:pt-8">
        <div className="plush-card-fuzzy rounded-3xl p-5 sm:p-8 relative">
          <div className="hidden sm:block absolute -top-5 -right-5">
            <PlushFlower variant="cream-gingham" size="sm" rotate={16} />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-5 text-sm">
              {error}
            </div>
          )}

          <form id="new-entry-form" onSubmit={handleSave} className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#876552] uppercase tracking-wider">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              <PearlBead size="sm" />
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Give your entry a title..."
              className="w-full paper-surface rounded-2xl px-4 py-3 font-serif text-xl sm:text-2xl font-bold text-[#3B251B] placeholder-[#B69F8E] focus:outline-none focus:ring-2 focus:ring-[#A88267]"
            />

            <div>
              <p className="text-xs font-semibold text-[#785A49] mb-2.5">
                How are you feeling?
              </p>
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
              placeholder="Write what happened today..."
              className="w-full paper-surface rounded-2xl p-4 sm:p-5 text-[#3B251B] placeholder-[#B69F8E] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#A88267] resize-y"
            />
          </form>
        </div>
      </main>
    </div>
  )
}
