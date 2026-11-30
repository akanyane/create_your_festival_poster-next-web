export interface Artist {
  id: string
  name: string
  day: number
}

export type TemplateId = "sunset" | "neon" | "minimal" | "grunge" | "tropical" | "cyber"
export type PatternId = "none" | "grain" | "grid" | "halftone"

/** Everything that defines a poster. This is the unit saved, undone and exported. */
export interface PosterDoc {
  festivalName: string
  festivalDate: string
  festivalLocation: string
  tagline: string
  festivalDays: number
  artists: Artist[]

  templateId: TemplateId
  headingFont: string
  bodyFont: string
  backgroundColor1: string
  backgroundColor2: string
  gradientAngle: number
  textColor: string
  accentColor: string
  pattern: PatternId
}
