"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Data ──────────────────────────────────────────────────────────────────────
const MODELS = [
  {
    id: "llama" as const,
    name: "Fused LLaMA 70B",
    tag: "REASONING ENGINE",
    iconSrc: "/assets/Landing/Llama.png",
    imageSrc: "/assets/Landing/fusion1.png",
    accentFrom: "#7c3aed",
    accentTo: "#a855f7",
    borderHover: "hover:border-purple-500/60",
    glowColor: "rgba(124,58,237,0.35)",
    features: [
      { title: "Deep Insight Generation", text: "Diverse data, unified reasoning." },
      { title: "Adaptive Problem Solving", text: "Agile thinking for hard challenges." },
      { title: "Scalable Performance", text: "Engineered for scale and reliability." },
    ],
    crossTitle: "Gemma3 12B",
    crossDescription: "Built on LLaMA's excellence, Gemma3 12B delivers:",
    crossFeatures: [
      { title: "Deep Insight Generation", text: "Fusion of data, deeper context." },
      { title: "Adaptive Problem Solving", text: "Intuitive intelligence for intricate tasks." },
      { title: "Scalable Performance", text: "Scalable efficiency, reliable results." },
    ],
  },
  {
    id: "gemma" as const,
    name: "Gemma3 12B",
    tag: "MULTIMODAL CORE",
    iconSrc: "/assets/Landing/Gemma.png",
    imageSrc: "/assets/Landing/fusion2.png",
    accentFrom: "#0ea5e9",
    accentTo: "#38bdf8",
    borderHover: "hover:border-sky-500/60",
    glowColor: "rgba(14,165,233,0.35)",
    features: [
      { title: "Deep Insight Generation", text: "Fusion of data, deeper context." },
      { title: "Adaptive Problem Solving", text: "Intuitive intelligence for intricate tasks." },
      { title: "Scalable Performance", text: "Scalable efficiency, reliable results." },
    ],
    crossTitle: "Fused LLaMA 70B",
    crossDescription: "Fused LLaMA 70B pushes generative intelligence by:",
    crossFeatures: [
      { title: "Deep Insight Generation", text: "Diverse data, unified reasoning." },
      { title: "Adaptive Problem Solving", text: "Agile thinking for hard challenges." },
      { title: "Scalable Performance", text: "Engineered for scale and reliability." },
    ],
  },
] as const;

type ModelId = (typeof MODELS)[number]["id"];

// ── Sub-components ─────────────────────────────────────────────────────────────

const DefaultContent = ({
  name,
  tag,
  iconSrc,
  accentFrom,
  accentTo,
}: {
  name: string;
  tag: string;
  iconSrc: string;
  accentFrom: string;
  accentTo: string;
}) => (
  <motion.div
    key="default"
    className="flex flex-col items-center justify-center w-full h-full gap-5 p-6 md:p-10"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.25 }}
  >
    {/* Tag pill */}
    <span
      className="text-[10px] md:text-xs font-bold tracking-[0.2em] px-3 py-1 rounded-full border"
      style={{
        background: `linear-gradient(135deg, ${accentFrom}22, ${accentTo}11)`,
        borderColor: `${accentFrom}55`,
        color: accentTo,
      }}
    >
      {tag}
    </span>

    {/* Icon */}
    <div className="relative">
      <div
        className="absolute inset-0 rounded-full blur-2xl opacity-40"
        style={{ background: `radial-gradient(circle, ${accentFrom}, transparent 70%)` }}
      />
      <img
        src={iconSrc}
        alt={name}
        className="relative w-20 h-20 md:w-32 md:h-32 object-contain drop-shadow-xl"
      />
    </div>

    {/* Name */}
    <h2
      className="text-xl md:text-3xl font-bold text-center"
      style={{
        background: `linear-gradient(135deg, #fff 40%, ${accentTo})`,
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
    >
      {name}
    </h2>

    {/* Hover hint */}
    <p className="text-white/30 text-xs tracking-widest uppercase hidden md:block">
      Hover to explore
    </p>
  </motion.div>
);

const SelfHoverContent = ({ imageSrc, name }: { imageSrc: string; name: string }) => (
  <motion.div
    key="self-hover"
    className="w-full h-full"
    initial={{ opacity: 0, scale: 1.04 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.97 }}
    transition={{ duration: 0.3 }}
  >
    <img
      src={imageSrc}
      alt={name}
      className="w-full h-full object-cover rounded-[1.4rem]"
    />
    {/* Subtle name overlay at bottom */}
    <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 to-transparent rounded-b-[1.4rem]">
      <p className="text-white font-bold text-lg">{name}</p>
    </div>
  </motion.div>
);

const CrossHoverContent = ({
  title,
  description,
  features,
  accentFrom,
  accentTo,
}: {
  title: string;
  description: string;
  features: { title: string; text: string }[];
  accentFrom: string;
  accentTo: string;
}) => (
  <motion.div
    key="cross-hover"
    className="w-full h-full flex flex-col justify-center p-6 md:p-10"
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3 }}
  >
    <p
      className="text-xs font-bold tracking-[0.18em] uppercase mb-3"
      style={{ color: accentTo }}
    >
      Paired model
    </p>
    <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">{title}</h2>
    <p className="text-white/50 text-sm md:text-base mb-6 md:mb-8 leading-relaxed">
      {description}
    </p>

    <div className="flex flex-col gap-3">
      {features.map((f, i) => (
        <motion.div
          key={i}
          className="flex items-start gap-3"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.07 }}
        >
          {/* Accent dot */}
          <span
            className="mt-[6px] w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: accentTo }}
          />
          <p className="text-white/80 text-sm md:text-base leading-snug">
            <span className="font-semibold text-white">{f.title}:</span>{" "}
            {f.text}
          </p>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

// ── Card ───────────────────────────────────────────────────────────────────────
const FusionCard = ({
  model,
  hovered,
  setHovered, // Pass setter down
}: {
  model: (typeof MODELS)[number];
  hovered: ModelId | null;
  setHovered: (id: ModelId | null) => void;
}) => {
  const isSelf = hovered === model.id;
  const isCross = hovered !== null && hovered !== model.id;
  const other = MODELS.find((m) => m.id !== model.id)!;

  return (
    <motion.div
      // Desktop Hover
      onMouseEnter={() => setHovered(model.id)}
      onMouseLeave={() => setHovered(null)}
      // Mobile Tap: Toggle logic
      onClick={(e) => {
        e.stopPropagation(); // Prevent background click from firing
        setHovered(isSelf ? null : model.id);
      }}
      className={`
        relative w-full max-w-[340px] md:max-w-none md:w-[460px] lg:w-[484px]
        min-h-[320px] md:h-[500px] lg:h-[524px]
        rounded-[1.5rem] border border-white/10
        backdrop-blur-md overflow-hidden cursor-pointer
        transition-all duration-500
        ${model.borderHover}
      `}
      style={{
        background: isSelf
          ? `linear-gradient(135deg, ${model.accentFrom}18, ${model.accentTo}08)`
          : "rgba(255,255,255,0.03)",
        boxShadow: isSelf
          ? `0 0 60px ${model.glowColor}, 0 0 0 1px ${model.accentFrom}33`
          : "none",
      }}
      animate={{
        scale: isCross ? 0.97 : 1,
        y: isSelf ? -6 : 0,
      }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
    >
      {/* Animated corner accent */}
      <div
        className="absolute top-0 left-0 w-24 h-24 pointer-events-none opacity-20"
        style={{
          background: `radial-gradient(circle at top left, ${model.accentFrom}, transparent 70%)`,
        }}
      />
      <div
        className="absolute bottom-0 right-0 w-32 h-32 pointer-events-none opacity-10"
        style={{
          background: `radial-gradient(circle at bottom right, ${model.accentTo}, transparent 70%)`,
        }}
      />

      {/* Content */}
<div className="relative w-full h-full">
        <AnimatePresence mode="wait">
          {isSelf ? (
            <SelfHoverContent key="self" imageSrc={model.imageSrc} name={model.name} />
          ) : isCross ? (
            <CrossHoverContent
              key="cross"
              title={model.crossTitle}
              description={model.crossDescription}
              features={model.crossFeatures}
              accentFrom={other.accentFrom}
              accentTo={other.accentTo}
            />
          ) : (
            <DefaultContent
              key="default"
              name={model.name}
              tag={model.tag}
              iconSrc={model.iconSrc}
              accentFrom={model.accentFrom}
              accentTo={model.accentTo}
            />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ── Connector between cards (desktop only) ─────────────────────────────────────
const Connector = ({ active }: { active: boolean }) => (
  <div className="hidden lg:flex flex-col items-center justify-center gap-2 flex-shrink-0">
    <motion.div
      className="w-px bg-gradient-to-b from-transparent via-white/30 to-transparent"
      animate={{ height: active ? 80 : 40, opacity: active ? 1 : 0.3 }}
      transition={{ duration: 0.4 }}
    />
    <motion.div
      className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center"
      animate={{
        borderColor: active ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.15)",
        scale: active ? 1.15 : 1,
      }}
      transition={{ duration: 0.3 }}
    >
      <svg viewBox="0 0 20 20" className="w-4 h-4 fill-white/50">
        <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
      </svg>
    </motion.div>
    <motion.div
      className="w-px bg-gradient-to-b from-transparent via-white/30 to-transparent"
      animate={{ height: active ? 80 : 40, opacity: active ? 1 : 0.3 }}
      transition={{ duration: 0.4 }}
    />
  </div>
);

const AdvancedFusionModels = () => {
  const [hovered, setHovered] = useState<ModelId | null>(null);

  // Clear selection when tapping the background on mobile
  const handleBackgroundClick = () => {
    setHovered(null);
  };

  return (
    <div 
      className="w-full flex flex-col items-center py-10 md:py-16 px-4 min-h-screen"
      onClick={handleBackgroundClick}
    >
      {/* Heading block */}
      <div className="text-center mb-10 md:mb-16 max-w-2xl">
        
        <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
          Advanced{" "}
          <span
            style={{
              background: "linear-gradient(90deg, #a855f7, #38bdf8)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Fusion Models
          </span>
        </h1>
        <p className="text-white/40 text-sm md:text-base mt-4 leading-relaxed">
          Two state-of-the-art models, fused into one intelligent system.
          <span className="hidden md:inline"> Hover a card to explore.</span>
        </p>
      </div>

      {/* Cards row */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 lg:gap-0 w-full max-w-5xl">
        <FusionCard
          model={MODELS[0]}
          hovered={hovered}
          setHovered={setHovered}
        />

        <Connector active={hovered !== null} />

        <FusionCard
          model={MODELS[1]}
          hovered={hovered}
          setHovered={setHovered}
        />
      </div>

      <p className="md:hidden text-white/25 text-xs tracking-widest uppercase mt-8 animate-pulse">
        {hovered ? "Tap background to reset" : "Tap a card to explore"}
      </p>
    </div>
  );
};

export default AdvancedFusionModels;