"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion"
import { Mic, Volume2, BrainCircuit, Radio } from "lucide-react"
import { VoiceBackground } from "@/components/voice-background"

const languageData: Record<string, { audioFile: string; native: string; script: string; color: string }> = {
  Hindi:     { audioFile: "/audios/hindi.mp3",     native: "हिन्दी",    script: "Devanagari", color: "#f97316" },
  Tamil:     { audioFile: "/audios/tamil.mp3",     native: "தமிழ்",     script: "Tamil",      color: "#ec4899" },
  Telugu:    { audioFile: "/audios/telugu.mp3",    native: "తెలుగు",    script: "Telugu",     color: "#8b5cf6" },
  Kannada:   { audioFile: "/audios/kannada.mp3",   native: "ಕನ್ನಡ",     script: "Kannada",    color: "#06b6d4" },
  Malayalam: { audioFile: "/audios/malyalam.mp3",  native: "മലയാളം",   script: "Malayalam",  color: "#10b981" },
  Bengali:   { audioFile: "/audios/bengali.mp3",   native: "বাংলা",     script: "Bengali",    color: "#f59e0b" },
  Marathi:   { audioFile: "/audios/marathi.mp3",   native: "मराठी",     script: "Devanagari", color: "#ef4444" },
  Punjabi:   { audioFile: "/audios/punjabi.mp3",   native: "ਪੰਜਾਬੀ",    script: "Gurmukhi",  color: "#a855f7" },
  Gujarati:  { audioFile: "/audios/gujrati.mp3",   native: "ગુજરાતી",   script: "Gujarati",   color: "#14b8a6" },
  English:   { audioFile: "/audios/english.mp3",   native: "English",   script: "Latin",      color: "#3b82f6" },
  Urdu:      { audioFile: "/audios/urdu.mp3",      native: "اردو",      script: "Nastaliq",   color: "#84cc16" },
  Sanskrit:  { audioFile: "/audios/sanskrit.mp3",  native: "संस्कृतम्", script: "Devanagari", color: "#f97316" },
  Nepali:    { audioFile: "/audios/nepali.mp3",    native: "नेपाली",    script: "Devanagari", color: "#06b6d4" },
  Oriya:     { audioFile: "/audios/odia.mp3",      native: "ଓଡ଼ିଆ",     script: "Odia",       color: "#ec4899" },
  Assamese:  { audioFile: "/audios/assamese.mp3",  native: "অসমীয়া",   script: "Bengali",    color: "#8b5cf6" },
}

function SoundMandala({ playing, color }: { playing: boolean; color: string }) {
  return (
    <div className="relative flex items-center justify-center w-44 h-44">
      {/* Pulsing rings */}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{ borderColor: color + "40" }}
          initial={{ width: 48, height: 48, opacity: 0.8 }}
          animate={playing ? {
            width: [48, 48 + (i + 1) * 30],
            height: [48, 48 + (i + 1) * 30],
            opacity: [0.6, 0],
          } : { width: 48 + i * 8, height: 48 + i * 8, opacity: 0.15 + i * 0.05 }}
          transition={playing ? {
            duration: 1.8,
            repeat: Infinity,
            delay: i * 0.35,
            ease: "easeOut",
          } : { duration: 0.5 }}
        />
      ))}

      {/* Decorative mandala petals */}
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.div
          key={`petal-${i}`}
          className="absolute w-1.5 h-5 rounded-full origin-bottom"
          style={{
            background: `linear-gradient(to top, ${color}60, transparent)`,
            bottom: "50%",
            left: "calc(50% - 3px)",
            transformOrigin: "bottom center",
            transform: `rotate(${i * 30}deg) translateY(-28px)`,
          }}
          animate={playing ? {
            scaleY: [1, 1.6, 1],
            opacity: [0.4, 0.9, 0.4],
          } : { scaleY: 1, opacity: 0.2 }}
          transition={{ duration: 0.8, repeat: playing ? Infinity : 0, delay: i * 0.06 }}
        />
      ))}

      {/* Center mic button */}
      <motion.div
        className="relative z-10 w-14 h-14 rounded-full flex items-center justify-center"
        style={{ background: `linear-gradient(135deg, ${color}30, ${color}10)`, border: `1.5px solid ${color}50` }}
        animate={playing ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.6, repeat: playing ? Infinity : 0 }}
      >
        <Mic className="w-6 h-6" style={{ color }} />
      </motion.div>
    </div>
  )
}


function LangCard({
  language, native, script, color, index, isPlaying, onClick,
}: {
  language: string; native: string; script: string; color: string;
  index: number; isPlaying: boolean; onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      className="relative text-left w-full rounded-2xl overflow-hidden group focus:outline-none"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      style={{
        background: isPlaying
          ? `linear-gradient(135deg, ${color}22, ${color}0a)`
          : "rgba(255,255,255,0.03)",
        border: `1px solid ${isPlaying ? color + "50" : "rgba(255,255,255,0.08)"}`,
        boxShadow: isPlaying ? `0 0 32px ${color}25, 0 0 0 1px ${color}30` : "none",
        transition: "all 0.35s ease",
      }}
    >
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl"
        style={{ background: `radial-gradient(circle at 30% 50%, ${color}15, transparent 70%)` }}
      />

      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[1px] transition-opacity duration-300"
        style={{
          background: `linear-gradient(to right, transparent, ${color}80, transparent)`,
          opacity: isPlaying ? 1 : 0,
        }}
      />

      <div className="relative z-10 p-5">
        {/* Native script — large and proud */}
        <div
          className="text-3xl font-bold mb-1 leading-tight"
          style={{ color: isPlaying ? color : "rgba(255,255,255,0.85)" }}
        >
          {native}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-white/60 text-sm font-medium">{language}</div>
            <div className="text-white/25 text-[11px] mt-0.5">{script} script</div>
          </div>

          {/* Play indicator */}
          <motion.div
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}20`, border: `1px solid ${color}40` }}
            animate={isPlaying ? { scale: [1, 1.15, 1] } : { scale: 1 }}
            transition={{ duration: 0.6, repeat: isPlaying ? Infinity : 0 }}
          >
            {isPlaying ? (
              <Radio className="w-3.5 h-3.5" style={{ color }} />
            ) : (
              <Volume2 className="w-3.5 h-3.5" style={{ color: color + "80" }} />
            )}
          </motion.div>
        </div>
      </div>

      {/* Waveform bars when playing */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 flex items-end justify-center gap-[3px] pb-1 px-4 h-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {Array.from({ length: 16 }).map((_, i) => (
              <motion.div
                key={i}
                className="w-[3px] rounded-full flex-shrink-0"
                style={{ background: color + "70" }}
                animate={{ height: [3, Math.random() * 14 + 4, 3] }}
                transition={{
                  duration: 0.4 + Math.random() * 0.3,
                  repeat: Infinity,
                  delay: i * 0.05,
                  ease: "easeInOut",
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

export default function Page() {
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null)
  const [playingLanguage, setPlayingLanguage] = useState<string | null>(null)
  const [audioError, setAudioError] = useState<string | null>(null)
  const activeColor = playingLanguage ? languageData[playingLanguage]?.color ?? "#f97316" : "#f97316"

  useEffect(() => {
    return () => { currentAudio?.pause() }
  }, [currentAudio])

  const playAudio = (language: keyof typeof languageData) => {
    setAudioError(null)
    if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0 }
    const data = languageData[language]
    if (!data) return

    try {
      setPlayingLanguage(language)
      const audio = new Audio(data.audioFile)
      audio.onended = () => setPlayingLanguage(null)
      audio.onerror = () => {
        setPlayingLanguage(null)
        setAudioError(`Could not play the ${language} audio file.`)
      }
      setCurrentAudio(audio)
      audio.play().catch(() => {
        setPlayingLanguage(null)
        setAudioError(`Could not play the ${language} audio file.`)
      })
    } catch {
      setPlayingLanguage(null)
    }
  }

  const languages = Object.entries(languageData)

  return (
    <>

      <VoiceBackground />

      <main
        className="relative min-h-screen"
        // style={{ background: "#080810" }}
      >
        {/* ── Hero ── */}
        <section className="relative z-10 pt-28 pb-16 px-4 flex flex-col items-center text-center">
          {/* Main title */}
          <motion.h1
            className="display-font text-5xl md:text-7xl lg:text-8xl text-white mb-4 leading-[0.95]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            Speak Every
          </motion.h1>
          <motion.h1
            className="display-font text-5xl md:text-7xl lg:text-8xl mb-6 leading-[0.95]"
            style={{
              background: `linear-gradient(135deg, #f97316, #f59e0b, #ec4899)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Indian Tongue
          </motion.h1>

          <motion.p
            className="text-white/45 text-lg max-w-lg leading-relaxed mb-10 font-light"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Click any language below to hear HindAI introduce itself — natively, naturally,
            in the script of your choice.
          </motion.p>

          {/* Sound mandala hero visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <SoundMandala playing={!!playingLanguage} color={activeColor} />
          </motion.div>

          {/* Currently playing label */}
          <AnimatePresence>
            {playingLanguage && (
              <motion.div
                className="mt-5 flex items-center gap-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
              >
                <span className="text-white/40 text-sm">Now playing</span>
                <span
                  className="text-base font-bold"
                  style={{ color: activeColor }}
                >
                  {languageData[playingLanguage]?.native} · {playingLanguage}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error message */}
          <AnimatePresence>
            {audioError && (
              <motion.div
                className="mt-4 px-4 py-2 rounded-lg text-sm text-orange-300/80"
                style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {audioError}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ── Language Grid ── */}
        <section className="relative z-10 max-w-6xl mx-auto px-4 pb-20">
          {/* Section label */}
          <div className="flex items-center gap-4 mb-6">
            <div className="h-[1px] flex-1" style={{ background: "linear-gradient(to right, transparent, rgba(255,255,255,0.1))" }} />
            <span className="text-white/25 text-xs font-medium tracking-[0.2em] uppercase">Select a Language</span>
            <div className="h-[1px] flex-1" style={{ background: "linear-gradient(to left, transparent, rgba(255,255,255,0.1))" }} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {languages.map(([lang, data], index) => (
              <LangCard
                key={lang}
                language={lang}
                native={data.native}
                script={data.script}
                color={data.color}
                index={index}
                isPlaying={playingLanguage === lang}
                onClick={() => playAudio(lang as keyof typeof languageData)}
              />
            ))}
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="relative z-10 max-w-4xl mx-auto px-4 pb-24">
          <div
            className="rounded-3xl p-8 md:p-10"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <h2 className="display-font text-2xl md:text-3xl text-white mb-8 text-center">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: <Mic className="w-5 h-5" />,
                  color: "#f97316",
                  title: "Pick a Language",
                  desc: "Tap any card to select from 15 Indian languages including regional scripts.",
                },
                {
                  icon: <Volume2 className="w-5 h-5" />,
                  color: "#ec4899",
                  title: "Listen Live",
                  desc: "Pre-recorded native-quality audio plays instantly in your browser.",
                },
                {
                  icon: <BrainCircuit className="w-5 h-5" />,
                  color: "#8b5cf6",
                  title: "AI Multilingual",
                  desc: "HindAI is built to understand and respond in the language you love.",
                },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  className="flex flex-col items-center text-center p-4 rounded-2xl group"
                  style={{ background: "rgba(255,255,255,0.02)" }}
                  whileHover={{ y: -4 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                    style={{ background: `${step.color}18`, border: `1px solid ${step.color}30`, color: step.color }}
                  >
                    {step.icon}
                  </div>
                  <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                  <p className="text-white/35 text-sm leading-relaxed font-light">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

    </>
  )
}