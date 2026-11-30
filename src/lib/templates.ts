import type { PatternId, PosterDoc, TemplateId } from "@/types/poster"

export type DecorId = "sunset" | "synth" | "minimal" | "grunge" | "tropical" | "cyber"
export type TitleEffect = "none" | "shadow" | "retro" | "neon" | "glitch"
export type DayStyle = "line" | "pill" | "bracket" | "solid"

export type TemplateDefaults = Pick<
  PosterDoc,
  | "headingFont"
  | "bodyFont"
  | "backgroundColor1"
  | "backgroundColor2"
  | "gradientAngle"
  | "textColor"
  | "accentColor"
  | "pattern"
>

export interface PosterTemplate {
  id: TemplateId
  name: string
  decor: DecorId
  titleEffect: TitleEffect
  dayStyle: DayStyle
  frame: boolean
  defaults: TemplateDefaults
}

export const TEMPLATES: PosterTemplate[] = [
  {
    id: "sunset",
    name: "Retro Sunset",
    decor: "sunset",
    titleEffect: "retro",
    dayStyle: "pill",
    frame: false,
    defaults: {
      headingFont: "abril-fatface",
      bodyFont: "poppins",
      backgroundColor1: "#ff4e50",
      backgroundColor2: "#f9d423",
      gradientAngle: 160,
      textColor: "#ffffff",
      accentColor: "#2b1055",
      pattern: "none",
    },
  },
  {
    id: "neon",
    name: "Neon Nights",
    decor: "synth",
    titleEffect: "neon",
    dayStyle: "bracket",
    frame: true,
    defaults: {
      headingFont: "monoton",
      bodyFont: "space-grotesk",
      backgroundColor1: "#0b0630",
      backgroundColor2: "#4a1a8a",
      gradientAngle: 170,
      textColor: "#ffffff",
      accentColor: "#00f0ff",
      pattern: "none",
    },
  },
  {
    id: "minimal",
    name: "Minimal",
    decor: "minimal",
    titleEffect: "none",
    dayStyle: "line",
    frame: true,
    defaults: {
      headingFont: "space-grotesk",
      bodyFont: "inter",
      backgroundColor1: "#f5f1ea",
      backgroundColor2: "#e8e2d6",
      gradientAngle: 180,
      textColor: "#151515",
      accentColor: "#d62828",
      pattern: "none",
    },
  },
  {
    id: "grunge",
    name: "Grunge",
    decor: "grunge",
    titleEffect: "shadow",
    dayStyle: "solid",
    frame: false,
    defaults: {
      headingFont: "anton",
      bodyFont: "oswald",
      backgroundColor1: "#1c1c1c",
      backgroundColor2: "#3a1212",
      gradientAngle: 160,
      textColor: "#f2efe6",
      accentColor: "#ff3b30",
      pattern: "grain",
    },
  },
  {
    id: "tropical",
    name: "Tropical",
    decor: "tropical",
    titleEffect: "retro",
    dayStyle: "pill",
    frame: false,
    defaults: {
      headingFont: "righteous",
      bodyFont: "poppins",
      backgroundColor1: "#00b4a6",
      backgroundColor2: "#fdd835",
      gradientAngle: 150,
      textColor: "#ffffff",
      accentColor: "#ff2e7e",
      pattern: "none",
    },
  },
  {
    id: "cyber",
    name: "Cyberpunk",
    decor: "cyber",
    titleEffect: "glitch",
    dayStyle: "solid",
    frame: true,
    defaults: {
      headingFont: "rubik-mono",
      bodyFont: "space-grotesk",
      backgroundColor1: "#0a0a0a",
      backgroundColor2: "#1f1a00",
      gradientAngle: 135,
      textColor: "#ffffff",
      accentColor: "#fcee0a",
      pattern: "grid",
    },
  },
]

export function getTemplate(id: TemplateId): PosterTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]
}

export const PATTERNS: { id: PatternId; label: string }[] = [
  { id: "none", label: "None" },
  { id: "grain", label: "Film grain" },
  { id: "grid", label: "Grid" },
  { id: "halftone", label: "Halftone" },
]
