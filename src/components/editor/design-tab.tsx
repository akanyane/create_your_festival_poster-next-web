import { useDeferredValue } from "react"
import { ScaledPoster } from "@/components/poster/scaled-poster"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { FONTS } from "@/lib/fonts"
import { getTemplate, PATTERNS, TEMPLATES } from "@/lib/templates"
import { cn } from "@/lib/utils"
import { usePosterStore } from "@/store/poster-store"
import type { PatternId, PosterDoc, TemplateId } from "@/types/poster"

type ColorKey = "backgroundColor1" | "backgroundColor2" | "textColor" | "accentColor"

const COLORS: { key: ColorKey; label: string }[] = [
  { key: "backgroundColor1", label: "Background 1" },
  { key: "backgroundColor2", label: "Background 2" },
  { key: "textColor", label: "Text" },
  { key: "accentColor", label: "Accent" },
]

function FontSelect({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  return (
    <div>
      <Label className="mb-2">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONTS.map((f) => (
            <SelectItem key={f.id} value={f.id} style={{ fontFamily: f.family }}>
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function DesignTab() {
  const doc = usePosterStore((s) => s.doc)
  const setField = usePosterStore((s) => s.setField)
  const applyTemplate = usePosterStore((s) => s.applyTemplate)

  // Thumbnails show the user's own content but may lag a frame behind while typing.
  const deferred = useDeferredValue(doc)

  const thumbDoc = (id: TemplateId): PosterDoc => {
    return { ...deferred, templateId: id, ...getTemplate(id).defaults }
  }

  return (
    <div className="space-y-5">
      <div>
        <Label className="mb-3">Template</Label>
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => applyTemplate(t.id)}
              className={cn(
                "relative rounded-lg border-2 p-1 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary",
                doc.templateId === t.id ? "border-primary bg-primary/10" : "border-transparent hover:border-ink/25",
              )}
              title={`Apply ${t.name} (resets colors and fonts)`}
            >
              <div className="pointer-events-none">
                <ScaledPoster doc={thumbDoc(t.id)} className="rounded shadow-none" />
              </div>
              <span
                className={cn(
                  "mt-1.5 block truncate text-center font-label text-[0.6rem] uppercase tracking-[0.12em]",
                  doc.templateId === t.id ? "text-primary" : "text-muted-foreground",
                )}
              >
                {doc.templateId === t.id ? "● " : ""}
                {t.name}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Applying a template resets colors, fonts and texture.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FontSelect label="Heading font" value={doc.headingFont} onChange={(v) => setField("headingFont", v)} />
        <FontSelect label="Body font" value={doc.bodyFont} onChange={(v) => setField("bodyFont", v)} />
      </div>

      <div>
        <Label className="mb-3">Colors</Label>
        <div className="grid grid-cols-2 gap-2">
          {COLORS.map(({ key, label }) => (
            <label
              key={key}
              htmlFor={key}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-black/20 p-2 transition-colors hover:border-ink/30"
            >
              <Input
                id={key}
                type="color"
                value={doc[key]}
                onChange={(e) => setField(key, e.target.value)}
                className="size-9 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-ink/30 bg-transparent p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0"
              />
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium">{label}</span>
                <span className="block font-label text-[0.62rem] uppercase text-muted-foreground">{doc[key]}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-3">Gradient angle</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[doc.gradientAngle]}
            min={0}
            max={360}
            step={5}
            onValueChange={(v) => setField("gradientAngle", v[0])}
            className="flex-1"
          />
          <span className="w-14 text-right font-display text-xl font-extrabold text-primary">{doc.gradientAngle}°</span>
        </div>
      </div>

      <div>
        <Label className="mb-2">Texture</Label>
        <Select value={doc.pattern} onValueChange={(v) => setField("pattern", v as PatternId)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PATTERNS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
