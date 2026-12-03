'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function DashboardPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.replace('/login')
      } else {
        setUserEmail(user.email ?? null)
        setLoading(false)
      }
    })
  }, [router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Loading your diary...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📔</span>
            <h1 className="text-lg font-bold text-amber-400">Chacha&apos;s Diary</h1>
          </div>
          <button
            onClick={handleSignOut}
            className="text-sm text-zinc-400 hover:text-white transition"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-2">Welcome to your diary!</h2>
          <p className="text-zinc-400 text-sm">
            Signed in as <span className="text-amber-400">{userEmail}</span>
          </p>
          <p className="text-zinc-500 text-sm mt-4">
            Next up: we&apos;ll connect your Supabase <code className="text-zinc-300">entries</code> table so you can write, view, and save diary entries here.
          </p>
        </div>
      </main>
    </div>
  )
}
