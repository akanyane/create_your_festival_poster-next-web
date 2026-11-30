import { create } from "zustand"
import { persist } from "zustand/middleware"
import { normalizeArtistName } from "@/lib/artist"
import { MAX_ARTISTS_PER_DAY, MAX_DAYS, MIN_DAYS } from "@/lib/constants"
import { getTemplate } from "@/lib/templates"
import type { Artist, PosterDoc, TemplateId } from "@/types/poster"

const HISTORY_LIMIT = 50
const COALESCE_MS = 800

const newId = () => crypto.randomUUID()

export const createInitialDoc = (): PosterDoc => ({
  festivalName: "YOUR FESTIVAL",
  festivalDate: "SUMMER 2025",
  festivalLocation: "SOMEWHERE AMAZING",
  tagline: "THREE DAYS OF LIVE MUSIC",
  festivalDays: 3,
  artists: [
    { id: newId(), name: "HEADLINER 1", day: 1 },
    { id: newId(), name: "HEADLINER 2", day: 2 },
    { id: newId(), name: "ARTIST 3", day: 3 },
    { id: newId(), name: "ARTIST 4", day: 1 },
    { id: newId(), name: "ARTIST 5", day: 2 },
    { id: newId(), name: "ARTIST 6", day: 3 },
  ],
  templateId: "sunset",
  ...getTemplate("sunset").defaults,
})

const countOnDay = (artists: Artist[], day: number) => artists.filter((a) => a.day === day).length

/** Moves artists from removed days to the first day with room; drops them only if every day is full. */
function reassignOverflow(artists: Artist[], days: number): Artist[] {
  const result = artists.filter((a) => a.day <= days)
  for (const artist of artists.filter((a) => a.day > days)) {
    const target = Array.from({ length: days }, (_, i) => i + 1).find(
      (d) => countOnDay(result, d) < MAX_ARTISTS_PER_DAY,
    )
    if (target) result.push({ ...artist, day: target })
  }
  return result
}

interface PosterState {
  doc: PosterDoc
  past: PosterDoc[]
  future: PosterDoc[]
  lastEdit: { key: string; at: number } | null

  setField: <K extends Exclude<keyof PosterDoc, "artists" | "festivalDays">>(key: K, value: PosterDoc[K]) => void
  applyTemplate: (id: TemplateId) => void
  /** Replaces the whole poster (import, shared link). One undo step. */
  loadDoc: (doc: PosterDoc) => void
  setDays: (days: number) => void
  addArtist: (name: string, day: number) => boolean
  /** Renames an artist in place, keeping its id, day and position. One undo step; no-op if empty or unchanged. */
  renameArtist: (id: string, name: string) => void
  removeArtist: (id: string) => void
  moveArtist: (id: string, direction: "up" | "down") => void
  changeArtistDay: (id: string, day: number) => boolean
  /** Applies a full drag & drop result: artist ids per day, in display order. */
  setLineup: (layout: Record<string, string[]>) => void
  undo: () => void
  redo: () => void
  reset: () => void
}

export const usePosterStore = create<PosterState>()(
  persist(
    (set, get) => {
      /** Applies an edit to the document and records history. Same-key edits within COALESCE_MS share one undo step. */
      const edit = (update: (doc: PosterDoc) => PosterDoc, key?: string) => {
        const { doc, past, lastEdit } = get()
        const next = update(doc)
        if (next === doc) return
        const now = Date.now()
        const coalesce = key !== undefined && lastEdit?.key === key && now - lastEdit.at < COALESCE_MS
        set({
          doc: next,
          past: coalesce ? past : [...past, doc].slice(-HISTORY_LIMIT),
          future: [],
          lastEdit: key !== undefined ? { key, at: now } : null,
        })
      }

      return {
        doc: createInitialDoc(),
        past: [],
        future: [],
        lastEdit: null,

        setField: (key, value) => edit((doc) => ({ ...doc, [key]: value }), key),

        loadDoc: (doc) => edit(() => doc),

        applyTemplate: (id) => edit((doc) => ({ ...doc, templateId: id, ...getTemplate(id).defaults })),

        setDays: (days) =>
          edit((doc) => {
            const festivalDays = Math.min(MAX_DAYS, Math.max(MIN_DAYS, days))
            if (festivalDays === doc.festivalDays) return doc
            return { ...doc, festivalDays, artists: reassignOverflow(doc.artists, festivalDays) }
          }, "days"),

        addArtist: (name, day) => {
          const normalized = normalizeArtistName(name)
          if (!normalized || countOnDay(get().doc.artists, day) >= MAX_ARTISTS_PER_DAY) return false
          edit((doc) => ({
            ...doc,
            artists: [...doc.artists, { id: newId(), name: normalized, day }],
          }))
          return true
        },

        renameArtist: (id, name) => {
          const normalized = normalizeArtistName(name)
          if (!normalized) return
          edit((doc) =>
            doc.artists.some((a) => a.id === id && a.name !== normalized)
              ? { ...doc, artists: doc.artists.map((a) => (a.id === id ? { ...a, name: normalized } : a)) }
              : doc,
          )
        },

        removeArtist: (id) => edit((doc) => ({ ...doc, artists: doc.artists.filter((a) => a.id !== id) })),

        moveArtist: (id, direction) =>
          edit((doc) => {
            const artist = doc.artists.find((a) => a.id === id)
            if (!artist) return doc
            const sameDay = doc.artists.filter((a) => a.day === artist.day)
            const pos = sameDay.findIndex((a) => a.id === id)
            const neighbor = sameDay[direction === "up" ? pos - 1 : pos + 1]
            if (!neighbor) return doc
            const artists = [...doc.artists]
            const i = artists.findIndex((a) => a.id === id)
            const j = artists.findIndex((a) => a.id === neighbor.id)
            ;[artists[i], artists[j]] = [artists[j], artists[i]]
            return { ...doc, artists }
          }),

        changeArtistDay: (id, day) => {
          const artists = get().doc.artists
          const artist = artists.find((a) => a.id === id)
          if (!artist || artist.day === day) return true
          if (countOnDay(artists, day) >= MAX_ARTISTS_PER_DAY) return false
          edit((doc) => ({ ...doc, artists: doc.artists.map((a) => (a.id === id ? { ...a, day } : a)) }))
          return true
        },

        setLineup: (layout) =>
          edit((doc) => {
            const byId = new Map(doc.artists.map((a) => [a.id, a]))
            const artists: Artist[] = []
            for (const [day, ids] of Object.entries(layout)) {
              if (ids.length > MAX_ARTISTS_PER_DAY) return doc
              for (const id of ids) {
                const artist = byId.get(id)
                if (artist) artists.push({ ...artist, day: Number(day) })
              }
            }
            // Never lose an artist because the layout was incomplete.
            if (artists.length !== doc.artists.length) return doc
            const unchanged = artists.every((a, i) => a.id === doc.artists[i].id && a.day === doc.artists[i].day)
            return unchanged ? doc : { ...doc, artists }
          }),

        undo: () => {
          const { past, doc, future } = get()
          if (past.length === 0) return
          set({
            doc: past[past.length - 1],
            past: past.slice(0, -1),
            future: [doc, ...future],
            lastEdit: null,
          })
        },

        redo: () => {
          const { future, doc, past } = get()
          if (future.length === 0) return
          set({ doc: future[0], past: [...past, doc], future: future.slice(1), lastEdit: null })
        },

        reset: () => edit(() => createInitialDoc()),
      }
    },
    {
      name: "festival-poster:doc",
      version: 2,
      partialize: (state) => ({ doc: state.doc }),
      // Older saves lack the design fields; fill them from the defaults so nothing is undefined.
      merge: (persisted, current) => {
        const saved = (persisted as { doc?: Partial<PosterDoc> } | undefined)?.doc
        return { ...current, doc: { ...current.doc, ...saved } }
      },
    },
  ),
)
