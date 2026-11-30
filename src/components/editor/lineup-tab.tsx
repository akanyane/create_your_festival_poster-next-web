import { move } from "@dnd-kit/helpers"
import { DragDropProvider } from "@dnd-kit/react"
import { Plus } from "lucide-react"
import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MAX_ARTIST_NAME_LENGTH } from "@/lib/artist"
import { MAX_ARTISTS_PER_DAY } from "@/lib/constants"
import { usePosterStore } from "@/store/poster-store"
import type { Artist } from "@/types/poster"
import { DayArtists } from "./artist-list"

type Layout = Record<string, string[]>

function buildLayout(artists: Artist[], days: number[]): Layout {
  return Object.fromEntries(days.map((d) => [String(d), artists.filter((a) => a.day === d).map((a) => a.id)]))
}

export function LineupTab() {
  const artists = usePosterStore((s) => s.doc.artists)
  const festivalDays = usePosterStore((s) => s.doc.festivalDays)
  const addArtist = usePosterStore((s) => s.addArtist)
  const renameArtist = usePosterStore((s) => s.renameArtist)
  const removeArtist = usePosterStore((s) => s.removeArtist)
  const moveArtist = usePosterStore((s) => s.moveArtist)
  const changeArtistDay = usePosterStore((s) => s.changeArtistDay)
  const setLineup = usePosterStore((s) => s.setLineup)

  const [name, setName] = useState("")
  const [day, setDay] = useState(1)
  const [message, setMessage] = useState<string | null>(null)
  // While dragging, the layout lives here so the list reorders live; it is committed once on drop.
  const [dragLayout, setDragLayout] = useState<Layout | null>(null)

  const days = useMemo(() => Array.from({ length: festivalDays }, (_, i) => i + 1), [festivalDays])
  const storeLayout = useMemo(() => buildLayout(artists, days), [artists, days])
  const layout = dragLayout ?? storeLayout
  const artistById = useMemo(() => new Map(artists.map((a) => [a.id, a])), [artists])
  const dayCounts = useMemo(
    () => Object.fromEntries(days.map((d) => [d, layout[String(d)]?.length ?? 0])) as Record<number, number>,
    [days, layout],
  )
  const isFull = (d: number) => artists.filter((a) => a.day === d).length >= MAX_ARTISTS_PER_DAY
  // The chosen day may no longer exist after reducing the number of days.
  const selectedDay = day > festivalDays ? 1 : day
  const fullMessage = (d: number) => `Day ${d} already has ${MAX_ARTISTS_PER_DAY} artists`

  const handleAdd = () => {
    if (!name.trim()) return
    if (addArtist(name, selectedDay)) {
      setName("")
      setMessage(null)
    } else {
      setMessage(fullMessage(selectedDay))
    }
  }

  const handleChangeDay = (id: string, target: number) => {
    setMessage(changeArtistDay(id, target) ? null : fullMessage(target))
  }

  return (
    <div className="space-y-4">
      <div>
        <Label className="mb-2">Add artist</Label>
        <div className="flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Artist name"
            maxLength={MAX_ARTIST_NAME_LENGTH}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            className="flex-1"
          />
          <Select value={String(selectedDay)} onValueChange={(v) => setDay(Number(v))}>
            <SelectTrigger className="w-[5.5rem]">
              <SelectValue placeholder="Day" />
            </SelectTrigger>
            <SelectContent>
              {days.map((d) => (
                <SelectItem key={d} value={String(d)} disabled={isFull(d)}>
                  Day {d} {isFull(d) ? "(Full)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAdd} size="icon" disabled={isFull(selectedDay)} title="Add artist">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {message && <p className="mt-2 font-label text-[0.7rem] text-destructive">{message}</p>}
      </div>

      <div>
        <Label className="mb-2">Lineup</Label>
        <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
          Up to {MAX_ARTISTS_PER_DAY} artists per day. The first artist of each day is the headliner and appears
          largest.
        </p>
        <DragDropProvider
          onDragStart={() => setDragLayout(storeLayout)}
          onDragOver={(event) => {
            if (!dragLayout) return
            const next = move(dragLayout, event)
            // A full day refuses the item. preventDefault stops dnd-kit from moving the DOM node
            // optimistically, which React would otherwise never undo because our state didn't change.
            if (Object.values(next).some((ids) => ids.length > MAX_ARTISTS_PER_DAY)) {
              event.preventDefault()
              return
            }
            setDragLayout(next)
          }}
          onDragEnd={(event) => {
            if (!event.canceled && dragLayout) setLineup(dragLayout)
            setDragLayout(null)
          }}
        >
          <div className="space-y-4">
            {days.map((d) => (
              <DayArtists
                key={d}
                day={d}
                days={days}
                artists={(layout[String(d)] ?? []).flatMap((id) => artistById.get(id) ?? [])}
                dayCounts={dayCounts}
                onMove={moveArtist}
                onChangeDay={handleChangeDay}
                onRename={renameArtist}
                onRemove={removeArtist}
              />
            ))}
          </div>
        </DragDropProvider>
      </div>
    </div>
  )
}
