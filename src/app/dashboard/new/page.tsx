'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { uploadDiaryPhoto } from '@/lib/uploadPhoto'
import { MOOD_OPTIONS } from '@/types/diary'
import { PlushFlower, PearlBead } from '@/components/PlushDecorations'

export default function NewEntryPage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.replace('/login')
    })
  }, [router])

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(null)
    setPhotoPreview('')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.replace('/login')
        return
      }

      let photoUrl: string | null = null
      if (photoFile) {
        photoUrl = await uploadDiaryPhoto(user.id, photoFile)
      }

      const { error: insertError } = await supabase.from('entries').insert({
        user_id: user.id,
        title: title.trim(),
        content: content.trim() || null,
        mood: mood || null,
        photo_url: photoUrl,
      })

      if (insertError) {
        throw new Error(insertError.message)
      }

      router.push('/dashboard')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save entry.')
      setSaving(false)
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
              rows={10}
              placeholder="Write what happened today..."
              className="w-full paper-surface rounded-2xl p-4 sm:p-5 text-[#3B251B] placeholder-[#B69F8E] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#A88267] resize-y"
            />

            {/* Photo Attachment */}
            <div className="pt-2 border-t border-[#E5D3C2]">
              <p className="text-xs font-semibold text-[#785A49] mb-2.5">
                Attach a photo (optional)
              </p>
              {photoPreview ? (
                <div className="relative inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt="Selected diary photo preview"
                    className="w-40 h-40 object-cover rounded-2xl border-2 border-[#D8BFA9] shadow-md"
                  />
                  <button
                    type="button"
                    onClick={clearPhoto}
                    title="Remove photo"
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#6C4B39] text-white text-xs font-bold flex items-center justify-center shadow hover:bg-[#4B3022] transition"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="inline-flex items-center gap-2.5 cursor-pointer bg-[#FAF2E8] hover:bg-[#EFE0CF] border border-[#DFC9B4] text-[#5F4233] text-sm font-medium px-4 py-2.5 rounded-2xl transition">
                  <span className="text-lg">📷</span>
                  <span>Choose a photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
