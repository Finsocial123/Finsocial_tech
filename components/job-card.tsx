"use client"

import { motion } from "framer-motion"
import { ArrowRight, Clock, MapPin } from "lucide-react"
import Link from "next/link"

interface JobCardProps {
  title: string
  location: string
  type: "Full-time" | "Part-time" | "Contract" | "Internship"
  department: string
  slug: string
}

export function JobCard({ title, location, type, department, slug }: JobCardProps) {
  return (
    <motion.div
      className="group relative rounded-xl border-2 border-primary/10 bg-card p-6 shadow-sm transition-all hover:shadow-md overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -5 }}
    >
      {/* Animated border effect */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
      >
        <motion.div
          className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-500/0 via-blue-500/70 to-blue-500/0 opacity-0 blur-md group-hover:opacity-100 transition-opacity duration-500"
          animate={{
            backgroundPosition: ["200% 0", "-200% 0"],
          }}
          transition={{
            duration: 3,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "mirror",
          }}
        />
        <div className="absolute inset-px rounded-xl bg-card" />
      </motion.div>

      {/* Internal blue glow effect */}
      <motion.div
        className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-all duration-300"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
      />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold">{title}</h3>
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            {department}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span>{location}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{type}</span>
          </div>
        </div>

        <motion.div className="mt-4" whileHover={{ x: 5 }} transition={{ type: "spring", stiffness: 400, damping: 10 }}>
          <Link href={`/careers/${slug}`} className="inline-flex items-center gap-1 text-primary group-hover:underline">
            View Details{" "}
            <motion.div
              className="relative inline-flex"
              whileHover={{
                x: 8,
                transition: { type: "spring", stiffness: 400, damping: 8, velocity: 10 },
              }}
            >
              <ArrowRight className="h-4 w-4 transition-transform" />
              <motion.div
                className="absolute inset-0 opacity-0"
                whileHover={{
                  x: -4,
                  opacity: [0, 0.5, 0],
                  transition: { duration: 0.3 },
                }}
              >
                <ArrowRight className="h-4 w-4" />
              </motion.div>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </motion.div>
  )
}

