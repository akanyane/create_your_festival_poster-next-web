import { Download, FileDown, FileUp, Link2, PenLine, Redo2, RotateCcw, Undo2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { type RefObject, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EXPORT_PRESETS, type ExportFormat, exportPoster, slugify } from "@/lib/export"
import { buildShareUrl, downloadText, parseProject, serializeProject } from "@/lib/project"
import { usePosterStore } from "@/store/poster-store"

interface ToolbarProps {
  posterRef: RefObject<HTMLDivElement | null>
  isEditing: boolean
  onToggleEditing: () => void
}

export function Toolbar({ posterRef, isEditing, onToggleEditing }: ToolbarProps) {
  const doc = usePosterStore((s) => s.doc)
  const canUndo = usePosterStore((s) => s.past.length > 0)
  const canRedo = usePosterStore((s) => s.future.length > 0)
  const undo = usePosterStore((s) => s.undo)
  const redo = usePosterStore((s) => s.redo)
  const reset = usePosterStore((s) => s.reset)
  const loadDoc = usePosterStore((s) => s.loadDoc)

  const [format, setFormat] = useState<ExportFormat>("png")
  const [presetId, setPresetId] = useState(EXPORT_PRESETS[0].id)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const noticeTimer = useRef<number | undefined>(undefined)

  const notify = (message: string) => {
    setNotice(message)
    window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2800)
  }

  const handleExport = async () => {
    if (!posterRef.current || busy) return
    setBusy(true)
    try {
      const preset = EXPORT_PRESETS.find((p) => p.id === presetId) ?? EXPORT_PRESETS[0]
      await exportPoster(posterRef.current, doc, format, preset)
    } catch (error) {
      console.error("Error exporting poster:", error)
      notify("Export failed. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(doc))
      notify("Link copied to clipboard")
    } catch {
      notify("Could not copy the link")
    }
  }

  const handleOpen = async (file: File | undefined) => {
    if (!file) return
    try {
      loadDoc(parseProject(await file.text()))
      notify("Project loaded")
    } catch (error) {
      notify(error instanceof SyntaxError ? "Invalid project file" : (error as Error).message)
    } finally {
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  return (
    <>
      <div className="flex flex-wrap justify-end items-center mb-4 gap-2">
        <Button variant="outline" size="icon" onClick={undo} disabled={!canUndo} title="Undo">
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={redo} disabled={!canRedo} title="Redo">
          <Redo2 className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={reset} title="Reset poster">
          <RotateCcw className="h-4 w-4" />
        </Button>

        <span className="mx-1 h-6 w-px bg-border" />

        <Button variant="outline" size="icon" onClick={handleShare} title="Copy shareable link">
          <Link2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => downloadText(`${slugify(doc.festivalName)}.poster.json`, serializeProject(doc))}
          title="Save project (.json)"
        >
          <FileDown className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={() => fileRef.current?.click()} title="Open project (.json)">
          <FileUp className="h-4 w-4" />
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => handleOpen(e.target.files?.[0])}
        />

        <span className="mx-1 h-6 w-px bg-border" />

        <Button variant="outline" onClick={onToggleEditing} className="gap-2 px-4 py-2 h-auto">
          {isEditing ? (
            "View Poster"
          ) : (
            <>
              <PenLine className="h-4 w-4" />
              Edit Poster
            </>
          )}
        </Button>

        <Select value={presetId} onValueChange={setPresetId}>
          <SelectTrigger className="w-[13.5rem]" aria-label="Export size">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EXPORT_PRESETS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
          <SelectTrigger className="w-24" aria-label="Export format">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="png">PNG</SelectItem>
            <SelectItem value="jpg">JPG</SelectItem>
            <SelectItem value="pdf">PDF</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleExport} disabled={busy} className="px-4 py-2 h-auto">
          <Download className="mr-2 h-4 w-4" />
          {busy ? "Exporting…" : "Export"}
        </Button>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
