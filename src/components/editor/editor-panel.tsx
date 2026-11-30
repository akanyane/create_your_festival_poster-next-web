import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { DesignTab } from "./design-tab"
import { DetailsTab } from "./details-tab"
import { LineupTab } from "./lineup-tab"

const TABS = [
  { id: "details", label: "Details", Component: DetailsTab },
  { id: "lineup", label: "Lineup", Component: LineupTab },
  { id: "design", label: "Design", Component: DesignTab },
] as const

export function EditorPanel() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("details")
  const Active = (TABS.find((t) => t.id === active) ?? TABS[0]).Component

  return (
    <motion.div
      className="w-full md:w-2/5"
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      <Card className="p-0 gap-0 max-h-[85vh] overflow-hidden">
        <div role="tablist" className="grid grid-cols-3 border-b">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active === t.id}
              onClick={() => setActive(t.id)}
              className={cn(
                "relative py-3 text-sm font-medium transition-colors",
                active === t.id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {active === t.id && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
            </button>
          ))}
        </div>
        <div className="overflow-y-auto p-6">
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
      </Card>
    </motion.div>
  )
}
