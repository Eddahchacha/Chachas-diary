'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { PlushFlower, PearlBead } from '@/components/PlushDecorations'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace('/dashboard')
      } else {
        router.replace('/login')
      }
    })
  }, [router])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-[#3B251B]">
      <div className="plush-card-fuzzy rounded-3xl px-8 py-7 flex flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-3">
          <PearlBead size="sm" />
          <PlushFlower variant="gingham-mocha" size="sm" rotate={12} />
          <PearlBead size="sm" />
        </div>
        <p className="font-serif text-lg font-semibold text-[#563829]">
          Opening Chacha&apos;s Diary...
        </p>
      </div>
    </div>
  )
}
