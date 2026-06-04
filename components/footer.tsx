"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  ArrowRight,
  Sparkles
} from "lucide-react"
import { useRouter } from "next/navigation"

const footerLinks =[
  { name: "Home", path: "/" },
  { name: "Products", path: "/products" },
  { name: "Investor", path: "/investor" },
  { name: "Services", path: "/services" },
  { name: "Plug AI", path: "/plugAi" },
  { name: "Careers", path: "/careers" },
  { name: "Contact Us", path: "/contact" },
  { name: "Try Hind AI", path: "/try-hind-ai" },
  { name: "Voice", path: "/voice-languages" },
]

const socialLinks =[
  { icon: <Facebook size={18} />, url: "https://facebook.com", label: "Facebook" },
  { icon: <Twitter size={18} />, url: "https://x.com/finsocialseo?s=11", label: "Twitter" },
  { icon: <Instagram size={18} />, url: "https://instagram.com", label: "Instagram" },
  { icon: <Linkedin size={18} />, url: "https://www.linkedin.com/company/finsocial-digital", label: "LinkedIn" },
]


export function Footer() {
  const [hoveredLink, setHoveredLink] = useState<string | null>(null)
 const router = useRouter();

  return (
    <footer className="relative z-40 bg-[#030305] pt-10 pb-10 overflow-hidden text-white border-t border-white/5">
      {/* --- Animated Top Border Glow --- */}
      <motion.div 
        className="absolute top-0 left-0 h-[1px] w-[200px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"
        animate={{ 
          x:["-100%", "500%"] 
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      {/* --- Ambient Background Orbs --- */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-blue-600/10 blur-[120px]"
          animate={{ scale:[1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] rounded-full bg-purple-600/10 blur-[120px]"
          animate={{ scale: [1, 1.3, 1], opacity:[0.3, 0.6, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      {/* --- Giant Background Watermark --- */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full overflow-hidden pointer-events-none flex justify-center opacity-[0.03] select-none">
        <h1 className="text-[15vw] font-black tracking-tighter whitespace-nowrap">
          FINSOCIAL
        </h1>
      </div>

      <div className="container relative z-10 px-6 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 mb-16">
          
          {/* --- Brand Section --- */}
          <div className="md:col-span-5 flex flex-col items-start">
            <Link href="/" passHref>
              <motion.div
                className="flex items-center gap-4 text-2xl font-bold cursor-pointer group"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* <div className="relative h-12 w-12 bg-white/5 rounded-xl p-1.5 shadow-lg border border-white/10 group-hover:border-blue-500/50 transition-colors duration-500">
                  <Image src="/logo.png" alt="Finsocial AI Logo" fill sizes="48px" className="object-contain p-1" />
                  <motion.div 
                    className="absolute inset-0 rounded-xl" 
                    animate={{ boxShadow:["0 0 0px rgba(59, 130, 246, 0)", "0 0 15px rgba(59, 130, 246, 0.4)", "0 0 0px rgba(59, 130, 246, 0)"] }} 
                    transition={{ duration: 3, repeat: Infinity }} 
                  />
                </div> */}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-gray-400 font-extrabold tracking-wide">
                  Finsocial
                </span>
              </motion.div>
            </Link>

            <p className="mt-6 text-gray-400 text-sm md:text-base leading-relaxed max-w-md">
              Powering the future of Generative Intelligence. We transform complex data into autonomous, agentic AI solutions for the modern financial landscape.
            </p>

            {/* Email CTA Badge */}
            <motion.div 
              className="mt-8 flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 w-fit cursor-pointer hover:bg-white/10 transition-colors"
              whileHover={{ y: -2 }}
            >
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium text-gray-300">Ready to innovate? </span>
              <button onClick={()=>{router.push("/contact")}} className="text-sm font-bold text-blue-400 hover:text-blue-300">
                Let's talk →
              </button>
            </motion.div>
          </div>

          {/* --- Quick Links Section --- */}
          <div className="md:col-span-4">
            <h3 className="text-lg font-semibold text-white mb-6 tracking-wide">Navigation</h3>
            <div className="grid grid-cols-2 gap-y-4 gap-x-2">
              {footerLinks.map((item) => (
                <Link key={item.name} href={item.path}>
                  <motion.div
                    className="relative text-sm text-gray-400 cursor-pointer flex items-center w-fit py-1"
                    onHoverStart={() => setHoveredLink(item.name)}
                    onHoverEnd={() => setHoveredLink(null)}
                  >
                    {/* Hover Arrow */}
                    <AnimatePresence>
                      {hoveredLink === item.name && (
                        <motion.div
                          initial={{ opacity: 0, x: -10, width: 0 }}
                          animate={{ opacity: 1, x: 0, width: 16 }}
                          exit={{ opacity: 0, x: -10, width: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden flex items-center justify-center mr-2 text-blue-500"
                        >
                          <ArrowRight size={14} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Text */}
                    <motion.span
                      animate={{ 
                        color: hoveredLink === item.name ? "#ffffff" : "#9ca3af",
                        x: hoveredLink === item.name ? 4 : 0
                      }}
                      transition={{ duration: 0.2 }}
                    >
                      {item.name}
                    </motion.span>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>

          {/* --- Socials & Legal Section --- */}
          <div className="md:col-span-3 flex flex-col md:items-end">
            <h3 className="text-lg font-semibold text-white mb-6 tracking-wide md:text-right w-full">Connect</h3>
            
            <div className="flex gap-3 mb-8">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-gray-400 overflow-hidden group"
                  whileHover={{ y: -5, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={social.label}
                >
                  {/* Hover Glow Background */}
                  <motion.div 
                    className="absolute inset-0 bg-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  <div className="relative z-10 group-hover:text-white transition-colors duration-300">
                    {social.icon}
                  </div>
                </motion.a>
              ))}
            </div>
          </div>

        </div>

        {/* --- Bottom Copyright Bar --- */}
        <motion.div 
          className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <p className="text-xs text-gray-500 font-medium">
            © 2025 Finsocial Digital Systems. All rights reserved.
          </p>
          {/* <div className="flex items-center gap-6 text-xs text-gray-500">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div> */}
        </motion.div>
      </div>
    </footer>
  )
}