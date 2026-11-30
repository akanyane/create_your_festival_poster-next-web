import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import type { PointerEvent, RefObject } from "react"
import { ScaledPoster } from "@/components/poster/scaled-poster"
import { getTemplate } from "@/lib/templates"
import { cn } from "@/lib/utils"
import type { PosterDoc } from "@/types/poster"

interface StageProps {
  doc: PosterDoc
  posterRef: RefObject<HTMLDivElement | null>
  /** In view mode the poster is shown larger and centered. */
  wide: boolean
}

const CORNERS = [
  "-left-3 -top-3 border-l border-t",
  "-right-3 -top-3 border-r border-t",
  "-bottom-3 -left-3 border-b border-l",
  "-bottom-3 -right-3 border-b border-r",
]

/**
 * Presents the poster like a piece on a stage: a glow taken from its own colors, crop marks,
 * and a slight tilt that follows the pointer. None of this is inside the exported node.
 */
export function Stage({ doc, posterRef, wide }: StageProps) {
  const reduceMotion = useReducedMotion()
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 120, damping: 18 })
  const sy = useSpring(py, { stiffness: 120, damping: 18 })
  const rotateY = useTransform(sx, [-1, 1], [-4, 4])
  const rotateX = useTransform(sy, [-1, 1], [4, -4])

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    px.set(((e.clientX - rect.left) / rect.width) * 2 - 1)
    py.set(((e.clientY - rect.top) / rect.height) * 2 - 1)
  }
  const onLeave = () => {
    px.set(0)
    py.set(0)
  }

  return (
    <div className={cn("relative order-1 w-full md:order-2", wide ? "mx-auto max-w-[800px]" : "md:w-[57%]")}>
      <div aria-hidden="true" className="pointer-events-none absolute -inset-10 -z-10">
        <div
          className="absolute -left-6 top-0 size-3/4 rounded-full opacity-50 blur-[90px] transition-colors duration-700"
          style={{ background: doc.backgroundColor1 }}
        />
        <div
          className="absolute -right-6 bottom-0 size-3/4 rounded-full opacity-50 blur-[90px] transition-colors duration-700"
          style={{ background: doc.backgroundColor2 }}
        />
      </div>

      <div className="relative">
        {CORNERS.map((c) => (
          <span
            key={c}
            aria-hidden="true"
            className={cn("pointer-events-none absolute z-10 size-5 border-ink/50", c)}
          />
        ))}

        <motion.div
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          style={reduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 1400 }}
        >
          <ScaledPoster
            doc={doc}
            posterRef={posterRef}
            className="rounded-sm shadow-[0_50px_100px_-30px_rgba(0,0,0,0.9)]"
          />
        </motion.div>
      </div>

      <div className="mt-4 flex items-center justify-between font-label text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
        <span>Live preview · 2:3</span>
        <span className="text-primary">● {getTemplate(doc.templateId).name}</span>
      </div>
    </div>
  )
}
