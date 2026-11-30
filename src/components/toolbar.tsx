import { Download, Eye, FileDown, FileUp, Link2, PenLine, Redo2, RotateCcw, Undo2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { type ReactNode, type RefObject, useRef, useState } from "react"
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

/** A labelled, segmented cluster of buttons. */
function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="hidden font-label text-[0.58rem] uppercase tracking-[0.25em] text-muted-foreground/70 md:block">
        {label}
      </span>
      <div className="flex items-center gap-1 rounded-lg border border-ink/15 bg-black/30 p-1">{children}</div>
    </div>
  )
}

function Text({ children }: { children: ReactNode }) {
  return <span className="hidden xl:inline">{children}</span>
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
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-4 rounded-2xl border border-border bg-card/70 p-3 md:backdrop-blur-md">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <Group label="History">
            <Button variant="ghost" size="sm" onClick={undo} disabled={!canUndo} title="Undo">
              <Undo2 />
              <Text>Undo</Text>
            </Button>
            <Button variant="ghost" size="sm" onClick={redo} disabled={!canRedo} title="Redo">
              <Redo2 />
              <Text>Redo</Text>
            </Button>
            <Button variant="ghost" size="sm" onClick={reset} title="Reset poster">
              <RotateCcw />
              <Text>Reset</Text>
            </Button>
          </Group>

          <Group label="Project">
            <Button variant="ghost" size="sm" onClick={handleShare} title="Copy shareable link">
              <Link2 />
              <Text>Share</Text>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => downloadText(`${slugify(doc.festivalName)}.poster.json`, serializeProject(doc))}
              title="Save project (.json)"
            >
              <FileDown />
              <Text>Save</Text>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()} title="Open project (.json)">
              <FileUp />
              <Text>Open</Text>
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => handleOpen(e.target.files?.[0])}
            />
          </Group>

          <Group label="View">
            <Button variant="ghost" size="sm" onClick={onToggleEditing}>
              {isEditing ? <Eye /> : <PenLine />}
              {isEditing ? "Preview" : "Edit"}
            </Button>
          </Group>
        </div>

        {/* On phones the export controls dock to the bottom of the screen so they are always one tap away. */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/15 bg-background/90 p-3 backdrop-blur-md md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <div className="flex items-end gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-none">
              <span className="hidden font-label text-[0.58rem] uppercase tracking-[0.25em] text-muted-foreground/70 md:block">
                Export
              </span>
              <div className="flex gap-2">
                <Select value={presetId} onValueChange={setPresetId}>
                  <SelectTrigger className="min-w-0 flex-1 md:w-[12rem] md:flex-none" aria-label="Export size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPORT_PRESETS.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                        <span className="text-muted-foreground max-sm:hidden">
                          {" "}
                          {p.width}×{p.height}
                        </span>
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
              </div>
            </div>
            <Button onClick={handleExport} disabled={busy} size="lg">
              <Download />
              {busy ? "Exporting…" : "Export"}
            </Button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-md border border-black bg-primary px-4 py-2 font-label text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--ink)] md:bottom-6"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
