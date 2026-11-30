import html2canvas from "html2canvas-pro"
import { POSTER_H, POSTER_W } from "@/components/poster/poster-canvas"
import type { PosterDoc } from "@/types/poster"

export type ExportFormat = "png" | "jpg" | "pdf"

export interface ExportPreset {
  id: string
  name: string
  width: number
  height: number
}

export const EXPORT_PRESETS: ExportPreset[] = [
  { id: "poster", name: "Poster", width: 1600, height: 2400 },
  { id: "story", name: "Story", width: 1080, height: 1920 },
  { id: "feed", name: "Feed", width: 1080, height: 1350 },
  { id: "square", name: "Square", width: 1080, height: 1080 },
]

export function slugify(value: string) {
  return value.trim().replace(/\s+/g, "-").toLowerCase() || "festival"
}

/** Renders the unscaled poster node to a canvas. `scale` multiplies the 800x1200 design size. */
export async function renderPoster(node: HTMLElement, scale = 2) {
  // Make sure web fonts are ready, otherwise the export falls back to a default face.
  await document.fonts.ready
  return html2canvas(node, {
    backgroundColor: null,
    scale,
    useCORS: true,
    width: POSTER_W,
    height: POSTER_H,
    onclone: (_doc, el) => {
      // The on-screen preview is CSS-scaled and tilted by the stage; export at the true design size.
      el.style.transform = "none"
      for (let node = el.parentElement; node; node = node.parentElement) {
        node.style.transform = "none"
        node.style.perspective = "none"
      }
    },
  })
}

/**
 * Places the poster centered on a canvas of another aspect ratio (Story, Feed, Square),
 * over the poster's own gradient so the result reads as one piece of artwork.
 */
function composeOnCanvas(poster: HTMLCanvasElement, doc: PosterDoc, width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas 2D is not available in this browser.")

  // CSS gradient angle: 0deg points up, increasing clockwise.
  const rad = (doc.gradientAngle * Math.PI) / 180
  const dx = Math.sin(rad)
  const dy = -Math.cos(rad)
  const half = (Math.abs(width * dx) + Math.abs(height * dy)) / 2
  const gradient = ctx.createLinearGradient(
    width / 2 - dx * half,
    height / 2 - dy * half,
    width / 2 + dx * half,
    height / 2 + dy * half,
  )
  gradient.addColorStop(0, doc.backgroundColor1)
  gradient.addColorStop(1, doc.backgroundColor2)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  const fit = Math.min((width * 0.9) / poster.width, (height * 0.92) / poster.height)
  const w = poster.width * fit
  const h = poster.height * fit
  ctx.shadowColor = "rgba(0,0,0,0.35)"
  ctx.shadowBlur = Math.round(width * 0.04)
  ctx.shadowOffsetY = Math.round(width * 0.012)
  ctx.drawImage(poster, (width - w) / 2, (height - h) / 2, w, h)
  return canvas
}

function download(href: string, filename: string) {
  const link = document.createElement("a")
  link.href = href
  link.download = filename
  link.click()
}

export async function exportPoster(node: HTMLElement, doc: PosterDoc, format: ExportFormat, preset: ExportPreset) {
  const rendered = await renderPoster(node)
  const isNative = preset.id === "poster"
  const canvas = isNative ? rendered : composeOnCanvas(rendered, doc, preset.width, preset.height)
  const name = `${slugify(doc.festivalName)}-${preset.id}`

  if (format === "png") {
    download(canvas.toDataURL("image/png"), `${name}.png`)
  } else if (format === "jpg") {
    download(canvas.toDataURL("image/jpeg", 0.95), `${name}.jpg`)
  } else {
    // Loaded on demand so the PDF library does not weigh down the first page load.
    const { jsPDF } = await import("jspdf")
    const pdf = new jsPDF({
      unit: "px",
      format: [canvas.width, canvas.height],
      orientation: canvas.width > canvas.height ? "landscape" : "portrait",
      hotfixes: ["px_scaling"],
    })
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, canvas.width, canvas.height)
    pdf.save(`${name}.pdf`)
  }
}
