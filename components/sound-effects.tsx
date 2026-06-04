"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"

interface SoundEffectsProps {
  children: React.ReactNode
}

export function SoundEffects({ children }: SoundEffectsProps) {
  const [isMuted, setIsMuted] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)
  const hoverSound = useRef<HTMLAudioElement | null>(null)
  const clickSound = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      hoverSound.current = new Audio("/sounds/hover.mp3")
      clickSound.current = new Audio("/sounds/click.mp3")

      hoverSound.current.volume = 0.2
      clickSound.current.volume = 0.3

      setIsInitialized(true)
    }

    return () => {
      hoverSound.current = null
      clickSound.current = null
    }
  }, [])

  const playHoverSound = () => {
    if (!isMuted && hoverSound.current) {
      hoverSound.current.currentTime = 0
      hoverSound.current.play().catch(() => {})
    }
  }

  const playClickSound = () => {
    if (!isMuted && clickSound.current) {
      clickSound.current.currentTime = 0
      clickSound.current.play().catch(() => {})
    }
  }

  useEffect(() => {
    if (!isInitialized) return

    const buttons = document.querySelectorAll("button, a")

    buttons.forEach((button) => {
      button.addEventListener("mouseenter", playHoverSound)
      button.addEventListener("click", playClickSound)
    })

    return () => {
      buttons.forEach((button) => {
        button.removeEventListener("mouseenter", playHoverSound)
        button.removeEventListener("click", playClickSound)
      })
    }
  }, [isInitialized, isMuted])

  return (
    <div>
      {children}
      <button
        onClick={() => setIsMuted(!isMuted)}
        className="fixed bottom-4 right-4 z-50 p-2 rounded-full bg-card border border-primary/20 shadow-md"
        aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
      >
        {isMuted ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-volume-x"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="22" x2="16" y1="9" y2="15" />
            <line x1="16" x2="22" y1="9" y2="15" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-volume-2"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>
    </div>
  )
}

