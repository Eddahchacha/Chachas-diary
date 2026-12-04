'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { PlushFlower, PearlBead } from '@/components/PlushDecorations'

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    if (data.session) {
      router.push('/dashboard')
    } else {
      setMessage('Account created! Check your email inbox to confirm your account, then sign in.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 overflow-x-hidden relative">
      <div className="hidden sm:block absolute top-10 right-12 opacity-90">
        <PlushFlower variant="cream-gingham" size="lg" rotate={-10} />
      </div>
      <div className="hidden sm:block absolute bottom-10 left-12 opacity-90">
        <PlushFlower variant="mocha-cream" size="lg" rotate={16} />
      </div>
      <div className="hidden md:block absolute top-32 left-24">
        <PearlBead size="lg" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-7">
          <div className="flex items-center justify-center gap-3 mb-3">
            <PearlBead size="sm" />
            <PlushFlower variant="mocha-cream" size="md" rotate={-6} />
            <PearlBead size="sm" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#4B3022] tracking-tight">
            Chacha&apos;s Diary
          </h1>
          <p className="text-[#7E5D4B] text-sm mt-1">
            Start your private cozy journaling space
          </p>
        </div>

        <div className="plush-card-fuzzy rounded-3xl p-6 sm:p-8 relative">
          <div className="absolute -top-6 -left-5 sm:-left-7">
            <PlushFlower variant="gingham-mocha" size="sm" rotate={-18} />
          </div>

          <div className="gingham-ribbon h-2 w-20 rounded-full mb-5 opacity-80" />
          <h2 className="font-serif text-xl font-semibold text-[#3B251B] mb-5">
            Create your account
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-4 text-sm">
              {error}
            </div>
          )}

          {message && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 mb-4 text-sm">
              {message}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#5F4233] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Eddah Chacha"
                className="w-full paper-surface rounded-xl px-4 py-3 text-[#3B251B] placeholder-[#B39B8A] focus:outline-none focus:ring-2 focus:ring-[#A88267]"
              />
            </div>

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
                minLength={6}
                placeholder="At least 6 characters"
                className="w-full paper-surface rounded-xl px-4 py-3 text-[#3B251B] placeholder-[#B39B8A] focus:outline-none focus:ring-2 focus:ring-[#A88267]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full teddy-btn font-semibold rounded-xl py-3 transition disabled:opacity-50 mt-2"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-[#785A49] text-sm mt-6">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-[#6C4B39] font-semibold underline decoration-[#C5A287] underline-offset-4 hover:text-[#3B251B]"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
