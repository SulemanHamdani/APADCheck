"use client"

import { motion } from "framer-motion"
import Image from "next/image"

export default function Background() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_20%_20%,rgba(16,185,129,0.25),transparent_60%),radial-gradient(1000px_500px_at_80%_30%,rgba(34,197,94,0.22),transparent_60%),radial-gradient(800px_600px_at_60%_80%,rgba(5,150,105,0.22),transparent_60%),linear-gradient(180deg,rgba(2,44,34,1)_0%,rgba(1,24,20,1)_100%)]" />
      <motion.div
        className="absolute -left-40 -top-40 h-[60vmax] w-[60vmax] rounded-full blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgba(16,185,129,0.18), transparent)" }}
        animate={{ x: [0, 40, -20, 0], y: [0, -10, 20, 0], scale: [1, 1.05, 0.98, 1] }}
        transition={{ duration: 28, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-20vmax] top-[10vmax] h-[55vmax] w-[55vmax] rounded-full blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgba(34,197,94,0.18), transparent)" }}
        animate={{ x: [0, -30, 25, 0], y: [0, 20, -15, 0], scale: [1, 1.02, 1.06, 1] }}
        transition={{ duration: 32, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-25vmax] left-[20%] h-[65vmax] w-[65vmax] rounded-full blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgba(52,211,153,0.16), transparent)" }}
        animate={{ x: [0, 10, -10, 0], y: [0, -30, 10, 0], scale: [1, 1.03, 0.97, 1] }}
        transition={{ duration: 36, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
      />
      {/* Subtle texture from your provided image */}
      <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay">
        <Image
          src="/images/green-texture.png"
          alt="Green marbled texture overlay"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.12] mix-blend-soft-light"
        style={{ backgroundImage: "url('/images/grain.png')", backgroundSize: "auto", backgroundRepeat: "repeat" }}
        aria-hidden
      />
    </div>
  )
}
