export interface PosterFont {
  id: string
  label: string
  family: string
  /** Multiplier on the title size, to compensate for very wide or condensed faces. */
  titleScale: number
}

export const FONTS: PosterFont[] = [
  { id: "bebas-neue", label: "Bebas Neue", family: '"Bebas Neue", sans-serif', titleScale: 1.3 },
  { id: "anton", label: "Anton", family: '"Anton", sans-serif', titleScale: 1.15 },
  { id: "oswald", label: "Oswald", family: '"Oswald", sans-serif', titleScale: 1.1 },
  { id: "monoton", label: "Monoton", family: '"Monoton", sans-serif', titleScale: 0.62 },
  { id: "abril-fatface", label: "Abril Fatface", family: '"Abril Fatface", serif', titleScale: 0.95 },
  { id: "playfair", label: "Playfair Display", family: '"Playfair Display", serif', titleScale: 0.95 },
  { id: "rubik-mono", label: "Rubik Mono One", family: '"Rubik Mono One", sans-serif', titleScale: 0.7 },
  { id: "bungee", label: "Bungee", family: '"Bungee", sans-serif', titleScale: 0.8 },
  { id: "righteous", label: "Righteous", family: '"Righteous", sans-serif', titleScale: 1 },
  { id: "pacifico", label: "Pacifico", family: '"Pacifico", cursive', titleScale: 0.9 },
  { id: "permanent-marker", label: "Permanent Marker", family: '"Permanent Marker", cursive', titleScale: 0.95 },
  { id: "space-grotesk", label: "Space Grotesk", family: '"Space Grotesk", sans-serif', titleScale: 1 },
  { id: "poppins", label: "Poppins", family: '"Poppins", sans-serif', titleScale: 0.95 },
  { id: "inter", label: "Inter", family: '"Inter", sans-serif', titleScale: 1 },
]

export function getFont(id: string): PosterFont {
  return FONTS.find((f) => f.id === id) ?? FONTS[0]
}
