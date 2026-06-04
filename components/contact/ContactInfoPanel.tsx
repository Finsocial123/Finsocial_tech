"use client";

import { motion } from "framer-motion";

const ACCENT = "#c0fdff";

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 + i * 0.12, type: "spring", stiffness: 200, damping: 22 },
  }),
};

function InfoCard({
  index,
  icon,
  title,
  items,
}: {
  index: number;
  icon: React.ReactNode;
  title: string;
  items: { label: string; value: string; href: string }[];
}) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="p-5 sm:p-6 sm:rounded-2xl border border-white/10 relative overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {/* ambient violet glow */}
      <div
        className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none"
        style={{ background: "rgba(124,77,255,0.1)", filter: "blur(36px)" }}
      />

      {/* title row */}
      <div className="flex items-center gap-2.5 mb-4">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "rgba(124,77,255,0.18)", color: ACCENT }}
        >
          {icon}
        </div>
        <h4 className="text-lg font-semibold text-white">{title}</h4>
      </div>

      {/* divider */}
      <div
        className="w-full h-px mb-4"
        style={{ background: "linear-gradient(90deg, rgba(124,77,255,0.35), transparent)" }}
      />

      {/* contact items */}
      <div className="flex flex-col gap-3">
        {items.map(({ label, value, href }) => (
          <div key={href}>
            <p className="text-xs uppercase tracking-[0.12em] font-medium mb-0.5" style={{ color: "#ffd6ff" }}>
              {label}
            </p>
            <motion.a
              href={href}
              whileHover={{ x: 3 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="text-sm font-medium break-all transition-colors duration-300"
              style={{ color: ACCENT }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#ffffff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = ACCENT)}
            >
              {value}
            </motion.a>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function ContactInfoPanel() {
  return (
    <div className="w-full lg:w-[34%] flex flex-col gap-4 sm:gap-6 md:gap-8">
      <InfoCard
        index={0}
        title="Email Us"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        }
        items={[
          {
            label: "General Inquiries",
            value: "info@finsocialdigitalsystems.com",
            href: "mailto:info@finsocialdigitalsystems.com",
          },
          {
            label: "Support",
            value: "contact@finsocialdigitalsystems.com",
            href: "mailto:contact@finsocialdigitalsystems.com",
          },
        ]}
      />

      <InfoCard
        index={1}
        title="Call Us"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.63 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        }
        items={[
          {
            label: "Main Office",
            value: "+91 8669024960",
            href: "tel:+918669024960",
          },
          {
            label: "Customer Support",
            value: "+91 8552905966",
            href: "tel:+918552905966",
          },
        ]}
      />
    </div>
  );
}