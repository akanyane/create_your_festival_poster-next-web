import { useDeferredValue } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { ScaledPoster } from "@/components/poster/scaled-poster"
import { FONTS } from "@/lib/fonts"
import { PATTERNS, TEMPLATES } from "@/lib/templates"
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
      <Label className="mb-1 text-xs">{label}</Label>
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
    const template = TEMPLATES.find((t) => t.id === id)!
    return { ...deferred, templateId: id, ...template.defaults }
  }

  return (
    <div className="space-y-5">
      <div>
        <Label className="mb-2">Template</Label>
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => applyTemplate(t.id)}
              className={cn(
                "rounded-md border-2 p-1 text-left transition",
                doc.templateId === t.id ? "border-primary" : "border-transparent hover:border-border",
              )}
              title={`Apply ${t.name} (resets colors and fonts)`}
            >
              <div className="pointer-events-none">
                <ScaledPoster doc={thumbDoc(t.id)} className="rounded shadow-none" />
              </div>
              <span className="mt-1 block text-center text-[11px] font-medium">{t.name}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">Applying a template resets colors, fonts and pattern.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FontSelect label="Heading font" value={doc.headingFont} onChange={(v) => setField("headingFont", v)} />
        <FontSelect label="Body font" value={doc.bodyFont} onChange={(v) => setField("bodyFont", v)} />
      </div>

      <div>
        <Label className="mb-2">Colors</Label>
        <div className="grid grid-cols-2 gap-3">
          {COLORS.map(({ key, label }) => (
            <div key={key}>
              <Label htmlFor={key} className="text-xs mb-1">{label}</Label>
              <Input
                id={key}
                type="color"
                value={doc[key]}
                onChange={(e) => setField(key, e.target.value)}
                className="w-full h-8 p-1"
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-1">Gradient angle</Label>
        <div className="flex items-center gap-2">
          <Slider
            value={[doc.gradientAngle]}
            min={0}
            max={360}
            step={5}
            onValueChange={(v) => setField("gradientAngle", v[0])}
            className="flex-1"
          />
          <span className="w-10 text-right text-sm">{doc.gradientAngle}°</span>
        </div>
      </div>

      <div>
        <Label className="mb-1">Texture</Label>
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
