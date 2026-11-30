import { normalizeArtistName } from "@/lib/artist"
import { MAX_ARTISTS_PER_DAY, MAX_DAYS, MIN_DAYS } from "@/lib/constants"
import { FONTS } from "@/lib/fonts"
import { PATTERNS, TEMPLATES } from "@/lib/templates"
import { createInitialDoc } from "@/store/poster-store"
import type { Artist, PatternId, PosterDoc, TemplateId } from "@/types/poster"

const HEX = /^#[0-9a-f]{6}$/i
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null

const text = (v: unknown, fallback: string, max: number) =>
  typeof v === "string" ? v.slice(0, max).toUpperCase() : fallback

const color = (v: unknown, fallback: string) => (typeof v === "string" && HEX.test(v) ? v : fallback)

/**
 * Turns untrusted data (an imported file, a shared link) into a valid PosterDoc.
 * Anything missing or invalid falls back to the defaults, so a bad file can never break the app.
 */
export function sanitizeDoc(raw: unknown): PosterDoc {
  const base = createInitialDoc()
  if (!isRecord(raw)) return base

  const days = Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round(Number(raw.festivalDays)) || base.festivalDays))

  const perDay = new Map<number, number>()
  const artists: Artist[] = []
  if (Array.isArray(raw.artists)) {
    for (const item of raw.artists) {
      if (!isRecord(item) || typeof item.name !== "string") continue
      const name = normalizeArtistName(item.name)
      const day = Math.round(Number(item.day))
      if (!name || !(day >= 1 && day <= days)) continue
      const used = perDay.get(day) ?? 0
      if (used >= MAX_ARTISTS_PER_DAY) continue
      perDay.set(day, used + 1)
      artists.push({ id: crypto.randomUUID(), name, day })
    }
  }

  const templateId = TEMPLATES.some((t) => t.id === raw.templateId) ? (raw.templateId as TemplateId) : base.templateId
  const font = (v: unknown, fallback: string) => (FONTS.some((f) => f.id === v) ? (v as string) : fallback)
  const angle = Number(raw.gradientAngle)

  return {
    festivalName: text(raw.festivalName, base.festivalName, 30),
    festivalDate: text(raw.festivalDate, base.festivalDate, 24),
    festivalLocation: text(raw.festivalLocation, base.festivalLocation, 30),
    tagline: text(raw.tagline, "", 40),
    festivalDays: days,
    artists: Array.isArray(raw.artists) ? artists : base.artists.filter((a) => a.day <= days),
    templateId,
    headingFont: font(raw.headingFont, base.headingFont),
    bodyFont: font(raw.bodyFont, base.bodyFont),
    backgroundColor1: color(raw.backgroundColor1, base.backgroundColor1),
    backgroundColor2: color(raw.backgroundColor2, base.backgroundColor2),
    gradientAngle: Number.isFinite(angle) ? Math.min(360, Math.max(0, angle)) : base.gradientAngle,
    textColor: color(raw.textColor, base.textColor),
    accentColor: color(raw.accentColor, base.accentColor),
    pattern: PATTERNS.some((p) => p.id === raw.pattern) ? (raw.pattern as PatternId) : base.pattern,
  }
}

/* ---------- JSON file ---------- */

const FILE_TAG = "festival-poster"

export function serializeProject(doc: PosterDoc): string {
  return JSON.stringify({ app: FILE_TAG, version: 1, doc }, null, 2)
}

export function parseProject(json: string): PosterDoc {
  const data: unknown = JSON.parse(json)
  if (!isRecord(data) || data.app !== FILE_TAG || !isRecord(data.doc)) {
    throw new Error("This file is not a festival poster project.")
  }
  return sanitizeDoc(data.doc)
}

export function downloadText(filename: string, content: string, mime = "application/json") {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/* ---------- shareable link ---------- */

const HASH_KEY = "p="

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")

const fromBase64Url = (value: string) => {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/")
  return Uint8Array.from(atob(padded + "=".repeat((4 - (padded.length % 4)) % 4)), (c) => c.charCodeAt(0))
}

export function buildShareUrl(doc: PosterDoc): string {
  // Artist ids are regenerated on load, so leave them out to keep the link short.
  const compact = { ...doc, artists: doc.artists.map(({ name, day }) => ({ name, day })) }
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify(compact)))
  return `${location.origin}${location.pathname}#${HASH_KEY}${payload}`
}

/** Returns the poster encoded in the current URL hash, or null if there is none or it is invalid. */
export function readShareHash(hash: string): PosterDoc | null {
  if (!hash.startsWith(`#${HASH_KEY}`)) return null
  try {
    const json = new TextDecoder().decode(fromBase64Url(hash.slice(HASH_KEY.length + 1)))
    return sanitizeDoc(JSON.parse(json))
  } catch {
    return null
  }
}
