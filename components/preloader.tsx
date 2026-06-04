'use client'

import { useState, useEffect, useRef } from 'react'

interface PreloaderProps {
  onRevealStart: () => void
  onComplete: () => void
}

export default function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const [stage, setStage] = useState<'black' | 'iceberg' | 'reveal'>('black')
  const hasStarted = useRef(false)

  useEffect(() => {
    // Guard against React StrictMode double-invocation
    if (hasStarted.current) return
    hasStarted.current = true

    // Stage 1 → 2: black screen for 800ms then show letters
    const t1 = setTimeout(() => setStage('iceberg'), 800)

    // Stage 2 → 3: letters animate for 2.5s then slide panels out
    const t2 = setTimeout(() => {
      setStage('reveal')
      onRevealStart()
    }, 3300)

    // Stage 3: panels take 1.2s to slide, then call complete
    const t3 = setTimeout(() => {
      onComplete()
    }, 4800)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [onRevealStart, onComplete])

  return (
    // overflow-hidden prevents the sliding panels from causing
    // a horizontal scrollbar flash during the animation
    <div className="fixed inset-0 z-[9999] overflow-hidden">

      {/* ── Stage 1: solid black ── */}
      {stage === 'black' && (
        <div className="absolute inset-0 bg-black" />
      )}

      {/* ── Stage 2: FINSOCIAL letter reveal + green panels ── */}
      {stage === 'iceberg' && (
        <div className="absolute inset-0 bg-black flex items-center justify-center">
          <div className="relative w-full h-full">

            {/* Green nature panels behind the text */}
            {/* w-full not w-screen — 100vw includes scrollbar and causes overflow */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="grid grid-cols-4 w-full h-full">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="relative overflow-hidden">
                    <div
                      className="w-full h-full"
                      style={{
                        background: i % 2 === 0
                          ? 'linear-gradient(135deg, #1a4a3a 0%, #2d5a4a 50%, #0f2f2a 100%)'
                          : 'linear-gradient(135deg, #4a6741 0%, #2a4a3a 50%, #1a3a2a 100%)',
                        animation: `reveal-nature ${0.8 + i * 0.1}s ease-out forwards`,
                        animationDelay: `${i * 0.1}s`,
                        clipPath: 'inset(0 100% 0 0)',
                      }}
                    />
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage: `
                          radial-gradient(circle at ${20 + i * 10}% 30%, rgba(255,255,255,0.1) 1px, transparent 1px),
                          radial-gradient(circle at ${50 + i * 8}% 60%, rgba(255,255,255,0.07) 2px, transparent 2px)`,
                        backgroundSize: '30px 30px, 50px 50px',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* FINSOCIAL letters */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div
                className="text-white font-bold tracking-wider select-none text-center overflow-hidden"
                style={{ fontSize: 'clamp(2rem, 15vw, 12rem)', lineHeight: 1 }}
              >
                {'FINSOCIAL'.split('').map((letter, index) => (
                  <span
                    key={index}
                    className="inline-block animate-letter-reveal"
                    style={{
                      animationDelay: `${0.3 + index * 0.08}s`,
                      animationFillMode: 'both',
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ── Stage 3: black panels slide left to reveal the site ── */}
      {stage === 'reveal' && (
        <div className="absolute inset-0 overflow-hidden">
          {/* w-full not w-screen */}
          <div className="grid grid-cols-4 w-full h-full">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-black animate-slide-left"
                style={{
                  animationDelay: `${i * 0.08}s`,
                  animationDuration: '1.2s',
                  animationFillMode: 'forwards',
                }}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  )
}