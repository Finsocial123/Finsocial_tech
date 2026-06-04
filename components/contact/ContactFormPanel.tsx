"use client";

import React, { FormEvent, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

interface ContactField {
  id: keyof Omit<ContactFormData, "message">;
  label: string;
  required: boolean;
  type?: string;
}

const fields: ContactField[] = [
  { id: "name",    label: "Full Name",    required: true  },
  { id: "email",   label: "Email",        required: true,  type: "email" },
  { id: "phone",   label: "Phone Number", required: false, type: "tel"   },
  { id: "subject", label: "Subject",      required: false  },
];

const EMPTY_FORM: ContactFormData = {
  name: "", email: "", phone: "", subject: "", message: "",
};

// ─── Violet Glow palette ───────────────────────────────────────────
const ACCENT      = "#ffd6ff";
const GRAD_FROM   = "#7c4dff";
const GRAD_TO     = "#b04dff";
const UNDERLINE   = `linear-gradient(90deg, ${GRAD_FROM}, ${GRAD_TO})`;
const BTN_SHADOW  = "0 0 24px 4px rgba(124,77,255,0.45)";
const BTN_SHADOW_SENT  = "0 0 24px 4px rgba(16,185,129,0.35)";
const BTN_SHADOW_ERROR = "0 0 24px 4px rgba(239,68,68,0.35)";

// ─── Floating-label input ──────────────────────────────────────────
function FloatingField({
  id, label, required, type = "text", value, onChange, disabled,
}: {
  id: string; label: string; required: boolean;
  type?: string; value: string; disabled?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.trim().length > 0;

  return (
    <div className="relative group">
      <div className="absolute bottom-0 left-0 h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: focused ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          style={{ height: "100%", background: UNDERLINE, originX: 0, width: "100%" }}
        />
      </div>

      <motion.label
        htmlFor={id}
        animate={{
          y:     lifted ? -22 : 2,
          scale: lifted ? 0.72 : 1,
          color: lifted ? (focused ? ACCENT : "#e2e8f0") : "#94a3b8",
        }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className="absolute left-0 top-1 text-base pointer-events-none origin-left font-medium tracking-wide"
      >
        {label}
        {required && <span className="ml-0.5 text-red-400">*</span>}
      </motion.label>

      <input
        id={id} name={id} type={type} value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        disabled={disabled}
        autoComplete="off"
        className="w-full bg-transparent border-none outline-none text-white text-base pt-6 pb-2 px-0 placeholder-transparent disabled:opacity-60 disabled:cursor-not-allowed"
        style={{ caretColor: ACCENT }}
      />
    </div>
  );
}

// ─── Floating-label textarea ───────────────────────────────────────
function FloatingTextarea({
  value, onChange, disabled,
}: {
  value: string; disabled?: boolean;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}) {
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.trim().length > 0;

  return (
    <div className="relative group">
      <div className="absolute bottom-0 left-0 h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: focused ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          style={{ height: "100%", background: UNDERLINE, originX: 0, width: "100%" }}
        />
      </div>

      <motion.label
        htmlFor="message"
        animate={{
          y:     lifted ? -22 : 2,
          scale: lifted ? 0.72 : 1,
          color: lifted ? (focused ? ACCENT : "#e2e8f0") : "#94a3b8",
        }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className="absolute left-0 top-1 text-base pointer-events-none origin-left font-medium tracking-wide"
      >
        Message <span className="text-red-400">*</span>
      </motion.label>

      <textarea
        id="message" name="message" required value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        rows={4}
        className="w-full bg-transparent border-none outline-none text-white text-base pt-6 pb-2 resize-none placeholder-transparent disabled:opacity-60 disabled:cursor-not-allowed"
        style={{ caretColor: ACCENT }}
      />
    </div>
  );
}

// ─── Send button ───────────────────────────────────────────────────
function SendButton({
  status,
}: {
  status: "idle" | "sending" | "sent" | "error";
}) {
  const isSent  = status === "sent";
  const isError = status === "error";

  const bg = isSent
    ? "linear-gradient(135deg,#10b981,#059669)"
    : isError
      ? "linear-gradient(135deg,#ef4444,#dc2626)"
      : `linear-gradient(135deg,${GRAD_FROM},${GRAD_TO})`;

  const shadow = isSent
    ? BTN_SHADOW_SENT
    : isError
      ? BTN_SHADOW_ERROR
      : BTN_SHADOW;

  return (
    <motion.button
      type="submit"
      disabled={status !== "idle"}
      whileHover={status === "idle" ? { scale: 1.04 } : {}}
      whileTap={status === "idle" ? { scale: 0.96 } : {}}
      transition={{ type: "spring", stiffness: 280, damping: 18 }}
      className="relative flex items-center gap-2 mt-10 mx-auto px-8 py-3.5 rounded-full text-base font-semibold text-white overflow-hidden cursor-pointer disabled:cursor-default"
      style={{ background: bg, boxShadow: shadow, transition: "background 0.4s ease, box-shadow 0.4s ease" }}
    >
      {/* Shimmer sweep — only while idle */}
      {status === "idle" && (
        <motion.span
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ repeat: Infinity, duration: 2.6, ease: "linear", repeatDelay: 1.4 }}
          style={{ width: "60%" }}
        />
      )}

      <AnimatePresence mode="wait">
        {status === "idle" && (
          <motion.span key="idle"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }} className="flex items-center gap-2"
          >
            <SendIcon /> Send Message
          </motion.span>
        )}
        {status === "sending" && (
          <motion.span key="sending"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }} className="flex items-center gap-2"
          >
            <SpinnerIcon /> Sending…
          </motion.span>
        )}
        {status === "sent" && (
          <motion.span key="sent"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }} className="flex items-center gap-2"
          >
            <CheckIcon /> Sent!
          </motion.span>
        )}
        {status === "error" && (
          <motion.span key="error"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }} className="flex items-center gap-2"
          >
            <ErrorIcon /> Failed — try again
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <motion.svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
      animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.75, ease: "linear" }}
    >
      <path d="M12 2a10 10 0 0 1 10 10" />
    </motion.svg>
  );
}
function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function ErrorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

// ─── Main form ─────────────────────────────────────────────────────
export default function ContactFormPanel() {
  const [formData, setFormData] = useState<ContactFormData>(EMPTY_FORM);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  // FIX: Removed the duplicate `isSending` state — `status` already tracks this.
  // FIX: Removed the debug useEffect that leaked env var names to the console.

  // FIX: Wrapped in useCallback for stable reference across renders
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    },
    [],
  );

  // FIX: Replaced emailjs with a fetch call to our own /api/contact route
  // so all sending happens server-side via nodemailer (no public API keys exposed).
  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      // Guard: don't allow re-submit while a request is in-flight or already sent
      if (status !== "idle") return;

      setStatus("sending");

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        const data: { message?: string } = await res.json();

        if (!res.ok) {
          throw new Error(data?.message ?? "Failed to send message");
        }

        setStatus("sent");
        setFormData(EMPTY_FORM);

        // Reset back to idle after 4 s so the user can send another message
        setTimeout(() => setStatus("idle"), 4000);
      } catch (err) {
        console.error(err);
        setStatus("error");
        // Reset back to idle after 4 s so the user can try again
        setTimeout(() => setStatus("idle"), 4000);
      }
    },
    [formData, status],
  );

  const isDisabled = status !== "idle";

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 22, delay: 0.1 }}
      className="w-full lg:w-2/4 p-10 sm:rounded-3xl border border-white/10 relative overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        boxShadow: "0 8px 48px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {/* ambient violet glow blobs */}
      <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full pointer-events-none"
        style={{ background: "rgba(124,77,255,0.12)", filter: "blur(48px)" }} />
      <div className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full pointer-events-none"
        style={{ background: "rgba(176,77,255,0.08)", filter: "blur(40px)" }} />

      {/* header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.45 }}
        className="mb-10"
      >
        <p className="text-xs uppercase tracking-[0.2em] font-semibold mb-1" style={{ color: ACCENT }}>
          Get in touch
        </p>
        <h2 className="text-2xl font-bold text-white">Send us a message</h2>
      </motion.div>

      {/* fields grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
        {fields.map(({ id, label, required, type }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.07, type: "spring", stiffness: 260, damping: 24 }}
          >
            <FloatingField
              id={id} label={label} required={required} type={type}
              value={formData[id]} onChange={handleChange} disabled={isDisabled}
            />
          </motion.div>
        ))}
      </div>

      {/* message */}
      <motion.div
        className="mt-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.58, type: "spring", stiffness: 260, damping: 24 }}
      >
        <FloatingTextarea value={formData.message} onChange={handleChange} disabled={isDisabled} />
      </motion.div>

      {/* char count */}
      <AnimatePresence>
        {formData.message.length > 0 && (
          <motion.p
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-xs text-right mt-1"
            style={{ color: "rgba(176,77,255,0.6)" }}
          >
            {formData.message.length} chars
          </motion.p>
        )}
      </AnimatePresence>

      <SendButton status={status} />
    </motion.form>
  );
}