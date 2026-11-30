import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { EditorPanel } from "@/components/editor/editor-panel"
import { ScaledPoster } from "@/components/poster/scaled-poster"
import { Toolbar } from "@/components/toolbar"
import { readShareHash } from "@/lib/project"
import { usePosterStore } from "@/store/poster-store"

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
      <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-24">
        <motion.h1
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-3xl font-bold mb-8 text-center"
        >
          Create Your Festival Poster
        </motion.h1>

        <div className="w-full max-w-6xl mx-auto">
          <Toolbar posterRef={posterRef} isEditing={isEditing} onToggleEditing={() => setIsEditing((v) => !v)} />

          <div className="flex flex-col md:flex-row gap-8">
            <AnimatePresence initial={false}>{isEditing && <EditorPanel key="editor" />}</AnimatePresence>
            <div className={`w-full ${isEditing ? "md:w-3/5" : "md:w-full"}`}>
              <ScaledPoster doc={doc} posterRef={posterRef} className={isEditing ? "" : "mx-auto max-w-[800px]"} />
            </div>
          </div>
        </div>
      </main>
    </MotionConfig>
  )
}
