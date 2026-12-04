'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { uploadDiaryPhoto } from '@/lib/uploadPhoto'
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
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')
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
        setPhotoUrl(loaded.photo_url)
        setPhotoPreview(loaded.photo_url ?? '')
      }

      setLoading(false)
    }

    if (params.id) {
      loadEntry()
    }
  }, [params.id, router])

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview)
    }
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const clearPhoto = () => {
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview)
    }
    setPhotoFile(null)
    setPhotoPreview('')
    setPhotoUrl(null)
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!entry) return
    setSaving(true)
    setError('')

    try {
      let nextPhotoUrl = photoUrl
      if (photoFile) {
        nextPhotoUrl = await uploadDiaryPhoto(entry.user_id, photoFile)
      }

      const { data, error: updateError } = await supabase
        .from('entries')
        .update({
          title: title.trim(),
          content: content.trim() || null,
          mood: mood || null,
          photo_url: nextPhotoUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', entry.id)
        .select()
        .single()

      if (updateError) {
        throw new Error(updateError.message)
      }

      const updated = data as DiaryEntry
      setEntry(updated)
      setPhotoUrl(updated.photo_url)
      setPhotoFile(null)
      setPhotoPreview(updated.photo_url ?? '')
      setIsEditing(false)
      setSaving(false)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update entry.')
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
                  setPhotoFile(null)
                  setPhotoUrl(entry.photo_url)
                  setPhotoPreview(entry.photo_url ?? '')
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
                rows={10}
                placeholder="Write your thoughts..."
                className="w-full paper-surface rounded-2xl p-4 sm:p-5 text-[#3B251B] placeholder-[#B69F8E] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#A88267] resize-y"
              />

              <div className="pt-2 border-t border-[#E5D3C2]">
                <p className="text-xs font-semibold text-[#785A49] mb-2.5">Photo</p>
                {photoPreview ? (
                  <div className="relative inline-block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoPreview}
                      alt="Diary photo preview"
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
                    <span>Attach a photo</span>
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

              {entry.photo_url && (
                <div className="paper-surface p-2 rounded-3xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={entry.photo_url}
                    alt={entry.title}
                    className="w-full max-h-96 object-cover rounded-2xl"
                  />
                </div>
              )}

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
