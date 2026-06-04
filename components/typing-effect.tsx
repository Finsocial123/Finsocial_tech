"use client"

import { useState, useEffect, useRef } from "react"

interface TypingEffectProps {
  text: string
  speed?: number
  delay?: number
  className?: string
  cursor?: boolean
  onComplete?: () => void
}

export function TypingEffect({
  text,
  speed = 50,
  delay = 0,
  className = "",
  cursor = true,
  onComplete,
}: TypingEffectProps) {
  const [displayText, setDisplayText] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    setDisplayText("")
    setIsTyping(false)

    timeoutRef.current = setTimeout(() => {
      setIsTyping(true)
      let currentIndex = 0

      const intervalId = setInterval(() => {
        if (currentIndex < text.length) {
          setDisplayText((prev) => prev + text.charAt(currentIndex))
          currentIndex++
        } else {
          clearInterval(intervalId)
          setIsTyping(false)
          if (onComplete) onComplete()
        }
      }, speed)

      return () => clearInterval(intervalId)
    }, delay)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [text, speed, delay, onComplete])

  return (
    <span className={className}>
      {displayText}
      {cursor && isTyping && <span className="inline-block w-[2px] h-[1em] bg-primary ml-[2px] animate-blink" />}
    </span>
  )
}

