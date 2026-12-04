'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { PlushFlower, PearlBead } from '@/components/PlushDecorations'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 overflow-x-hidden relative">
      {/* Subtle decorative plush accents on larger screens */}
      <div className="hidden sm:block absolute top-10 left-10 opacity-90">
        <PlushFlower variant="mocha-cream" size="lg" rotate={-14} />
      </div>
      <div className="hidden sm:block absolute bottom-10 right-10 opacity-90">
        <PlushFlower variant="cream-gingham" size="lg" rotate={18} />
      </div>
      <div className="hidden md:block absolute top-28 right-24">
        <PearlBead size="lg" />
      </div>
      <div className="hidden md:block absolute bottom-28 left-24">
        <PearlBead size="md" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-7 relative">
          <div className="flex items-center justify-center gap-3 mb-3">
            <PearlBead size="sm" />
            <PlushFlower variant="gingham-mocha" size="md" rotate={8} />
            <PearlBead size="sm" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#4B3022] tracking-tight">
            Chacha&apos;s Diary
          </h1>
          <p className="text-[#7E5D4B] text-sm mt-1">
            Your cozy little corner for daily thoughts
          </p>
        </div>

        <div className="plush-card-fuzzy rounded-3xl p-6 sm:p-8 relative">
          {/* Corner plush flower accent */}
          <div className="absolute -top-6 -right-5 sm:-right-7">
            <PlushFlower variant="beige-gingham" size="sm" rotate={22} />
          </div>

          <div className="gingham-ribbon h-2 w-20 rounded-full mb-5 opacity-80" />
          <h2 className="font-serif text-xl font-semibold text-[#3B251B] mb-5">
            Welcome back
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#5F4233] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full paper-surface rounded-xl px-4 py-3 text-[#3B251B] placeholder-[#B39B8A] focus:outline-none focus:ring-2 focus:ring-[#A88267]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#5F4233] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full paper-surface rounded-xl px-4 py-3 text-[#3B251B] placeholder-[#B39B8A] focus:outline-none focus:ring-2 focus:ring-[#A88267]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full teddy-btn font-semibold rounded-xl py-3 transition disabled:opacity-50 mt-2"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-[#785A49] text-sm mt-6">
            New here?{' '}
            <Link
              href="/signup"
              className="text-[#6C4B39] font-semibold underline decoration-[#C5A287] underline-offset-4 hover:text-[#3B251B]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
