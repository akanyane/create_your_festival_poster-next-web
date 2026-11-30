import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { MAX_DAYS, MIN_DAYS } from "@/lib/constants"
import { usePosterStore } from "@/store/poster-store"

const DAY_TICKS = Array.from({ length: MAX_DAYS - MIN_DAYS + 1 }, (_, i) => MIN_DAYS + i)

export function DetailsTab() {
  const doc = usePosterStore((s) => s.doc)
  const setField = usePosterStore((s) => s.setField)
  const setDays = usePosterStore((s) => s.setDays)
  const slug = doc.festivalName.toLowerCase().replace(/\s+/g, "")

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="festival-name">Festival name</Label>
        <Input
          id="festival-name"
          value={doc.festivalName}
          onChange={(e) => setField("festivalName", e.target.value.toUpperCase())}
          maxLength={30}
          className="h-12 font-display text-lg font-bold tracking-wide"
        />
        <p className="truncate font-label text-[0.65rem] tracking-wider text-muted-foreground">
          www.{slug}.com · @{slug}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="festival-date">Date</Label>
          <Input
            id="festival-date"
            value={doc.festivalDate}
            onChange={(e) => setField("festivalDate", e.target.value.toUpperCase())}
            maxLength={24}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="festival-location">Location</Label>
          <Input
            id="festival-location"
            value={doc.festivalLocation}
            onChange={(e) => setField("festivalLocation", e.target.value.toUpperCase())}
            maxLength={30}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="festival-tagline">Tagline</Label>
        <Input
          id="festival-tagline"
          value={doc.tagline}
          onChange={(e) => setField("tagline", e.target.value.toUpperCase())}
          placeholder="Optional"
          maxLength={40}
        />
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-black/20 p-4">
        <div className="flex items-end justify-between">
          <Label>Days on stage</Label>
          <span className="font-display text-4xl font-extrabold leading-none text-primary">
            {String(doc.festivalDays).padStart(2, "0")}
          </span>
        </div>
        <Slider
          value={[doc.festivalDays]}
          min={MIN_DAYS}
          max={MAX_DAYS}
          step={1}
          onValueChange={(v) => setDays(v[0])}
        />
        <div className="flex justify-between px-1 font-label text-[0.65rem] text-muted-foreground">
          {DAY_TICKS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
