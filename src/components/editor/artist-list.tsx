import { CollisionPriority } from "@dnd-kit/abstract"
import { useDroppable } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import { ArrowDown, ArrowUp, GripVertical, Pencil, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { memo, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MAX_ARTIST_NAME_LENGTH } from "@/lib/artist"
import { MAX_ARTISTS_PER_DAY } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Artist } from "@/types/poster"

/** Each day gets its own color, used on the card edge and on the day header. */
const DAY_COLORS = ["var(--primary)", "var(--hot)", "var(--cyan)", "var(--amber)"]
const dayColor = (day: number) => DAY_COLORS[(day - 1) % DAY_COLORS.length]

const PIPS = Array.from({ length: MAX_ARTISTS_PER_DAY }, (_, i) => i + 1)

interface NameEditorProps {
  initial: string
  onCommit: (name: string) => void
  onCancel: () => void
}

/** Inline text field. Enter or leaving the field saves, Escape cancels. */
function NameEditor({ initial, onCommit, onCancel }: NameEditorProps) {
  const [draft, setDraft] = useState(initial)
  const inputRef = useRef<HTMLInputElement>(null)
  // Enter, Escape and blur can fire one after another (unmounting the field can blur it); only the first counts.
  const finished = useRef(false)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const finish = (save: boolean) => {
    if (finished.current) return
    finished.current = true
    if (save) onCommit(draft)
    else onCancel()
  }

  return (
    <div>
      <Input
        ref={inputRef}
        value={draft}
        maxLength={MAX_ARTIST_NAME_LENGTH}
        aria-label={`Edit name of ${initial}`}
        onChange={(e) => setDraft(e.target.value.toUpperCase())}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
            finish(true)
          } else if (e.key === "Escape") {
            e.preventDefault()
            finish(false)
          }
        }}
        className="h-8 px-2 font-display text-sm font-bold uppercase tracking-wide"
      />
      <p className="mt-1 font-label text-[0.55rem] uppercase tracking-[0.18em] text-muted-foreground">
        Enter to save · Esc to cancel
      </p>
    </div>
  )
}

interface ArtistRowProps {
  artist: Artist
  /** Day the row is currently displayed in; differs from artist.day while dragging across days. */
  group: number
  position: number
  isLast: boolean
  days: number[]
  dayCounts: Record<number, number>
  onMove: (id: string, direction: "up" | "down") => void
  onChangeDay: (id: string, day: number) => void
  onRename: (id: string, name: string) => void
  onRemove: (id: string) => void
}

const ArtistRow = memo(function ArtistRow({
  artist,
  group,
  position,
  isLast,
  days,
  dayCounts,
  onMove,
  onChangeDay,
  onRename,
  onRemove,
}: ArtistRowProps) {
  const [editing, setEditing] = useState(false)
  const { ref, handleRef, isDragging } = useSortable({
    id: artist.id,
    index: position,
    group: String(group),
    type: "item",
    accept: "item",
  })

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className={isDragging ? "relative z-10" : "overflow-hidden"}
    >
      <div
        ref={ref}
        style={{ borderLeftColor: dayColor(group) }}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border border-l-[3px] border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-1.5 transition-[background-color,box-shadow,transform] hover:bg-white/[0.08]",
          isDragging && "rotate-1 scale-[1.03] border-primary/60 bg-popover shadow-[4px_4px_0_0_var(--primary)]",
        )}
      >
        <button
          ref={handleRef}
          type="button"
          className="cursor-grab touch-none rounded p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing"
          title="Drag to reorder or move to another day"
          aria-label={`Drag ${artist.name}`}
        >
          <GripVertical className="size-4" />
        </button>
        <span
          className={cn(
            "w-6 text-center font-display text-lg font-extrabold leading-none",
            position === 0 ? "text-primary" : "text-muted-foreground",
          )}
        >
          {position + 1}
        </span>
        <div className="min-w-0 flex-1">
          {editing ? (
            <NameEditor
              initial={artist.name}
              onCommit={(name) => {
                setEditing(false)
                onRename(artist.id, name)
              }}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <>
              <button
                type="button"
                onDoubleClick={() => setEditing(true)}
                title="Double-click to edit the name"
                className="line-clamp-2 w-full cursor-text break-words text-left font-display text-sm font-bold uppercase leading-tight tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {artist.name}
              </button>
              {position === 0 && (
                <div className="font-label text-[0.55rem] uppercase tracking-[0.22em] text-primary">Headliner</div>
              )}
            </>
          )}
        </div>
        {/* While editing, the other controls step aside so the field gets the whole row. */}
        {!editing && (
          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              title="Edit name"
              aria-pressed={editing}
              onClick={() => setEditing(true)}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              title="Move up"
              disabled={position === 0}
              onClick={() => onMove(artist.id, "up")}
            >
              <ArrowUp />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              title="Move down"
              disabled={isLast}
              onClick={() => onMove(artist.id, "down")}
            >
              <ArrowDown />
            </Button>
            <Select value={String(artist.day)} onValueChange={(v) => onChangeDay(artist.id, Number(v))}>
              <SelectTrigger size="sm" className="w-[4.7rem] px-2 font-label text-[0.65rem] uppercase tracking-wider">
                <SelectValue placeholder="Day" />
              </SelectTrigger>
              <SelectContent>
                {days.map((d) => {
                  const full = d !== artist.day && (dayCounts[d] ?? 0) >= MAX_ARTISTS_PER_DAY
                  return (
                    <SelectItem key={d} value={String(d)} disabled={full}>
                      Day {d} {full ? "(Full)" : ""}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-destructive hover:bg-destructive/15"
              title="Remove artist"
              onClick={() => onRemove(artist.id)}
            >
              <X />
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  )
})

interface DayArtistsProps {
  day: number
  days: number[]
  /** Artists of this day, already in display order (includes the optimistic order while dragging). */
  artists: Artist[]
  dayCounts: Record<number, number>
  onMove: ArtistRowProps["onMove"]
  onChangeDay: ArtistRowProps["onChangeDay"]
  onRename: ArtistRowProps["onRename"]
  onRemove: ArtistRowProps["onRemove"]
}

export function DayArtists({
  day,
  days,
  artists,
  dayCounts,
  onMove,
  onChangeDay,
  onRename,
  onRemove,
}: DayArtistsProps) {
  // A droppable column lets an item be dropped here even when the day is empty.
  const { ref, isDropTarget } = useDroppable({
    id: String(day),
    type: "column",
    accept: "item",
    collisionPriority: CollisionPriority.Low,
  })
  const atCapacity = artists.length >= MAX_ARTISTS_PER_DAY

  return (
    <div
      ref={ref}
      className={cn(
        "rounded-xl border border-border bg-black/20 p-3 transition-colors",
        isDropTarget && "border-primary/60 bg-primary/5",
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-display text-lg font-extrabold uppercase leading-none">
          <span className="size-2.5 rounded-full" style={{ background: dayColor(day) }} />
          Day {day}
        </h3>
        <div className="flex items-center gap-2" title={`${artists.length}/${MAX_ARTISTS_PER_DAY} artists`}>
          <div className="flex gap-0.5">
            {PIPS.map((n) => (
              <span
                key={n}
                className="h-3 w-1.5 rounded-[1px] transition-colors"
                style={{ background: n <= artists.length ? dayColor(day) : "rgb(243 238 227 / 12%)" }}
              />
            ))}
          </div>
          <span
            className={cn(
              "font-label text-[0.65rem] tracking-wider",
              atCapacity ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {artists.length}/{MAX_ARTISTS_PER_DAY}
          </span>
        </div>
      </div>

      <div className="min-h-10 space-y-1.5">
        <AnimatePresence initial={false}>
          {artists.map((artist, i) => (
            <ArtistRow
              key={artist.id}
              artist={artist}
              group={day}
              position={i}
              isLast={i === artists.length - 1}
              days={days}
              dayCounts={dayCounts}
              onMove={onMove}
              onChangeDay={onChangeDay}
              onRename={onRename}
              onRemove={onRemove}
            />
          ))}
        </AnimatePresence>
        {artists.length === 0 && (
          <p className="rounded-lg border border-dashed border-ink/20 py-3 text-center font-label text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
            Empty stage · drop an act here
          </p>
        )}
      </div>
    </div>
  )
}
