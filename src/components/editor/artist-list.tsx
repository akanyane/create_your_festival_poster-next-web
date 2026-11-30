import { CollisionPriority } from "@dnd-kit/abstract"
import { useDroppable } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { memo } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MAX_ARTISTS_PER_DAY } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Artist } from "@/types/poster"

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
  onRemove,
}: ArtistRowProps) {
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
      className="overflow-hidden"
    >
      <div
        ref={ref}
        className={cn(
          "flex items-center bg-muted/50 p-2 rounded transition-shadow",
          isDragging && "shadow-lg ring-2 ring-primary/40 bg-background",
        )}
      >
        <button
          ref={handleRef}
          type="button"
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground px-1 touch-none"
          title="Drag to reorder or move to another day"
          aria-label={`Drag ${artist.name}`}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="w-10 h-10 flex-shrink-0 flex flex-col items-center justify-center bg-background rounded-md border">
          <span className="text-sm font-bold">{position + 1}</span>
        </div>
        <div className="flex-1 ml-3 mr-2 truncate text-sm">{artist.name}</div>
        <div className="flex items-center gap-0.5 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Move up"
            disabled={position === 0}
            onClick={() => onMove(artist.id, "up")}
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Move down"
            disabled={isLast}
            onClick={() => onMove(artist.id, "down")}
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
          <div className="w-[4.5rem] flex-shrink-0">
            <Select value={String(artist.day)} onValueChange={(v) => onChangeDay(artist.id, Number(v))}>
              <SelectTrigger className="h-8 w-full text-xs px-2">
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
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive"
            title="Remove artist"
            onClick={() => onRemove(artist.id)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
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
  onRemove: ArtistRowProps["onRemove"]
}

export function DayArtists({ day, days, artists, dayCounts, onMove, onChangeDay, onRemove }: DayArtistsProps) {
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
      className={cn("border rounded-md p-3 transition-colors", isDropTarget && "bg-primary/5 border-primary/50")}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium">Day {day}</h3>
        <span className={`text-xs ${atCapacity ? "text-destructive" : "text-muted-foreground"}`}>
          {artists.length}/{MAX_ARTISTS_PER_DAY} artists
        </span>
      </div>

      <div className="space-y-2 min-h-10">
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
              onRemove={onRemove}
            />
          ))}
        </AnimatePresence>
        {artists.length === 0 && (
          <p className="text-muted-foreground text-sm italic text-center py-2">
            No artists for Day {day}. Drop one here.
          </p>
        )}
      </div>
    </div>
  )
}
