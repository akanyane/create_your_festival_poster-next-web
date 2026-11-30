import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { Backdrop } from "@/components/backdrop"
import { EditorPanel } from "@/components/editor/editor-panel"
import { HeaderMarquee } from "@/components/header-marquee"
import { SpinBadge } from "@/components/spin-badge"
import { Stage } from "@/components/stage"
import { Toolbar } from "@/components/toolbar"
import { readShareHash } from "@/lib/project"
import { usePosterStore } from "@/store/poster-store"

const LINES = [
  { id: "create", text: "Create your", outline: false },
  { id: "festival", text: "festival", outline: true },
  { id: "poster", text: "poster.", outline: false },
]

export default function App() {
  const doc = usePosterStore((s) => s.doc)
  const loadDoc = usePosterStore((s) => s.loadDoc)

  const posterRef = useRef<HTMLDivElement>(null)
  const [isEditing, setIsEditing] = useState(true)

  // Open a poster from a shared link (#p=...), then clean the URL so a refresh keeps local edits.
  useEffect(() => {
    const shared = readShareHash(window.location.hash)
    if (shared) {
      loadDoc(shared)
      history.replaceState(null, "", window.location.pathname + window.location.search)
    }
  }, [loadDoc])

  return (
    <MotionConfig reducedMotion="user">
      <Backdrop />
      <HeaderMarquee name={doc.festivalName} date={doc.festivalDate} location={doc.festivalLocation} />

      <main className="relative z-10 overflow-x-clip pb-32 md:pb-20">
        <header className="relative mx-auto w-full max-w-6xl px-4 pb-8 pt-10 md:pb-10 md:pt-14">
          <SpinBadge className="absolute right-4 top-12 hidden rotate-12 md:right-10 md:top-14 md:block lg:right-20" />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-4 font-label text-[0.7rem] uppercase tracking-[0.3em] text-primary"
          >
            ● Poster studio
          </motion.p>
          <h1 className="font-display text-[3.25rem] font-extrabold leading-[0.88] tracking-tight sm:text-7xl md:text-8xl">
            {LINES.map((line, i) => (
              <span key={line.id} className="block overflow-hidden pb-1">
                <motion.span
                  className={line.outline ? "text-outline block" : "block"}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.15 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base"
          >
            Pick a look, build the lineup, drop it on every feed. No sign-up, nothing leaves your browser.
          </motion.p>
        </header>

        <div className="mx-auto w-full max-w-6xl px-4">
          <Toolbar posterRef={posterRef} isEditing={isEditing} onToggleEditing={() => setIsEditing((v) => !v)} />

          <div className="flex flex-col gap-10 md:flex-row md:items-start">
            <AnimatePresence initial={false}>{isEditing && <EditorPanel key="editor" />}</AnimatePresence>
            <Stage doc={doc} posterRef={posterRef} wide={!isEditing} />
          </div>
        </div>

        <footer className="mx-auto mt-20 w-full max-w-6xl px-4 font-label text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
          Made for people who love a good lineup ✦
        </footer>
      </main>
    </MotionConfig>
  )
}
