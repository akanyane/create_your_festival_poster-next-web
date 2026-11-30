import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { MAX_DAYS, MIN_DAYS } from "@/lib/constants"
import { usePosterStore } from "@/store/poster-store"

export function DetailsTab() {
  const doc = usePosterStore((s) => s.doc)
  const setField = usePosterStore((s) => s.setField)
  const setDays = usePosterStore((s) => s.setDays)
  const slug = doc.festivalName.toLowerCase().replace(/\s+/g, "")

  return (
    <div className="space-y-4">
      <div>
        <Label className="mb-1" htmlFor="festival-name">
          Festival name
        </Label>
        <Input
          id="festival-name"
          value={doc.festivalName}
          onChange={(e) => setField("festivalName", e.target.value.toUpperCase())}
          maxLength={30}
        />
        <p className="text-xs text-muted-foreground mt-1">
          www.{slug}.com | @{slug}
        </p>
      </div>
      <div>
        <Label className="mb-1" htmlFor="festival-date">
          Date
        </Label>
        <Input
          id="festival-date"
          value={doc.festivalDate}
          onChange={(e) => setField("festivalDate", e.target.value.toUpperCase())}
          maxLength={24}
        />
      </div>
      <div>
        <Label className="mb-1" htmlFor="festival-location">
          Location
        </Label>
        <Input
          id="festival-location"
          value={doc.festivalLocation}
          onChange={(e) => setField("festivalLocation", e.target.value.toUpperCase())}
          maxLength={30}
        />
      </div>
      <div>
        <Label className="mb-1" htmlFor="festival-tagline">
          Tagline
        </Label>
        <Input
          id="festival-tagline"
          value={doc.tagline}
          onChange={(e) => setField("tagline", e.target.value.toUpperCase())}
          placeholder="Optional"
          maxLength={40}
        />
      </div>
      <div>
        <Label className="mb-1">Number of days</Label>
        <div className="flex items-center gap-2">
          <Slider
            value={[doc.festivalDays]}
            min={MIN_DAYS}
            max={MAX_DAYS}
            step={1}
            onValueChange={(v) => setDays(v[0])}
            className="flex-1"
          />
          <span className="w-8 text-center">{doc.festivalDays}</span>
        </div>
      </div>
    </div>
  )
}
