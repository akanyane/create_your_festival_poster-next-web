import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { usePosterStore } from "@/store/poster-store"
import { DesignTab } from "./design-tab"
import { DetailsTab } from "./details-tab"
import { LineupTab } from "./lineup-tab"

const TABS = [
  { id: "details", n: "01", label: "Details", Component: DetailsTab },
  { id: "lineup", n: "02", label: "Lineup", Component: LineupTab },
  { id: "design", n: "03", label: "Design", Component: DesignTab },
] as const

/** Half-circle cut-outs on both edges, like the perforation of a ticket stub. */
function Notches({ className }: { className?: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn("absolute -left-3 size-6 rounded-full border border-border bg-background", className)}
      />
      <span
        aria-hidden="true"
        className={cn("absolute -right-3 size-6 rounded-full border border-border bg-background", className)}
      />
    </>
  )
}

export function EditorPanel() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("details")
  const Active = (TABS.find((t) => t.id === active) ?? TABS[0]).Component
  const slug = usePosterStore((s) => s.doc.festivalName.toLowerCase().replace(/\s+/g, "-"))

  return (
    <motion.div
      className="order-2 w-full md:sticky md:top-6 md:order-1 md:w-[43%]"
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      <Card className="max-h-[calc(100vh-3rem)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-5 py-3 font-label text-[0.62rem] uppercase tracking-[0.25em]">
          <span className="text-primary">● Backstage pass</span>
          <span className="text-muted-foreground">Access all areas</span>
        </div>

        <div role="tablist" className="grid grid-cols-3 gap-1 p-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active === t.id}
              onClick={() => setActive(t.id)}
              className={cn(
                "relative flex flex-col items-start gap-0.5 rounded-lg px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary",
                active === t.id ? "text-foreground" : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
              )}
            >
              {active === t.id && (
                <motion.span
                  layoutId="tab-channel"
                  className="absolute inset-0 rounded-lg border border-ink/20 bg-white/[0.07]"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <span className="relative flex items-center gap-1.5 font-label text-[0.6rem] tracking-[0.2em]">
                <span
                  className={cn(
                    "size-1.5 rounded-full transition-colors",
                    active === t.id ? "bg-primary shadow-[0_0_8px_var(--primary)]" : "bg-ink/25",
                  )}
                />
                CH {t.n}
              </span>
              <span className="relative font-display text-base font-bold leading-none">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <Active />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative border-t border-dashed border-ink/25 px-5 py-3">
          <Notches className="-top-3" />
          <div className="flex items-center gap-4">
            <div className="barcode h-7 flex-1 opacity-70" aria-hidden="true" />
            <span className="max-w-[9rem] truncate font-label text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">
              Admit one · {slug || "festival"}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
