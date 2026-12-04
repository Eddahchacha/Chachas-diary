'use client'

import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PwaRegistrar() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  return null
}

export function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    // Register service worker required for installable PWA support
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true

    if (standalone) {
      queueMicrotask(() => setIsInstalled(true))
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
      setShowGuide(false)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null)
      }
      return
    }
    setShowGuide((prev) => !prev)
  }

  if (isInstalled) {
    return null
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstallClick}
        className="text-xs sm:text-sm font-semibold text-[#6C4B39] hover:text-[#3B251B] bg-[#FAF2E8] hover:bg-[#EFE0CF] border border-[#D4BCA6] px-3 py-1.5 rounded-full transition"
      >
        📲 Install App
      </button>

      {showGuide && (
        <div className="absolute right-0 mt-2 w-72 plush-card rounded-2xl p-4 z-30 text-left text-xs text-[#4B3022] space-y-2 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm">Install Chacha&apos;s Diary</span>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="text-[#846452] hover:text-[#3B251B] font-bold"
            >
              ✕
            </button>
          </div>
          <p>
            <strong>Android (Chrome):</strong> Tap the <strong>⋮</strong> menu →{' '}
            <strong>Add to Home screen</strong> or <strong>Install app</strong>.
          </p>
          <p>
            <strong>iPhone / iPad (Safari):</strong> Tap the <strong>Share</strong>{' '}
            button → <strong>Add to Home Screen</strong>.
          </p>
          <p>
            <strong>Desktop (Chrome / Edge):</strong> Click the install icon in the
            address bar → <strong>Install</strong>.
          </p>
        </div>
      )}
    </div>
  )
}
