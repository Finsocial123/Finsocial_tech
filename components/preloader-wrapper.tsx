'use client'

import { useState, useEffect, useRef } from 'react'
import Preloader from './preloader'

interface PreloaderWrapperProps {
  children: React.ReactNode
}

export default function PreloaderWrapper({ children }: PreloaderWrapperProps) {
  // KEY FIX: mounted starts false so SSR renders only {children} with no
  // preloader in the HTML. After hydration, mounted flips to true and the
  // preloader appears. This eliminates the hydration mismatch that was
  // causing the preloader to never show.
  const [mounted, setMounted] = useState(false)
  const [done, setDone] = useState(false)
  const hasCompleted = useRef(false)

  useEffect(() => {
    // Runs only in the browser after hydration completes
    setMounted(true)

    // Safety net: force-dismiss after 7 seconds no matter what
    const maxTimer = setTimeout(() => {
      if (!hasCompleted.current) {
        hasCompleted.current = true
        setDone(true)
        document.body.style.overflow = 'unset'
      }
    }, 7000)

    return () => clearTimeout(maxTimer)
  }, [])

  // Lock scroll while preloader is active
  useEffect(() => {
    if (!mounted || done) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = 'unset' }
  }, [mounted, done])

  const handleComplete = () => {
    if (hasCompleted.current) return
    hasCompleted.current = true
    setDone(true)
    document.body.style.overflow = 'unset'
  }

  return (
    <>
      {/* Page content always rendered (needed for SSR) */}
      {children}

      {/* Preloader only mounts in the browser after hydration, never on server */}
      {mounted && !done && (
        <Preloader
          onRevealStart={() => {}}
          onComplete={handleComplete}
        />
      )}
    </>
  )
}