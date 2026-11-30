import { useEffect, useRef, useState, type RefObject } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"
import type { PosterDoc } from "@/types/poster"
import { POSTER_H, POSTER_W, PosterCanvas } from "./poster-canvas"

interface ScaledPosterProps {
  doc: PosterDoc
  /** Points at the unscaled 800x1200 node, which is what gets exported. */
  posterRef?: RefObject<HTMLDivElement | null>
  className?: string
}

export function ScaledPoster({ doc, posterRef, className }: ScaledPosterProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / POSTER_W))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={wrapRef}
      className={cn("relative w-full overflow-hidden rounded-lg shadow-xl", className)}
      style={{ aspectRatio: `${POSTER_W} / ${POSTER_H}` }}
    >
      {/* Only this wrapper animates. The inner node is what gets exported, so it must stay static. */}
      <motion.div
        key={doc.templateId}
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="h-full w-full"
      >
        <div
          ref={posterRef}
          style={{ width: POSTER_W, height: POSTER_H, transform: `scale(${scale})`, transformOrigin: "top left" }}
        >
          <PosterCanvas doc={doc} />
        </div>
      </motion.div>
    </div>
  )
}
