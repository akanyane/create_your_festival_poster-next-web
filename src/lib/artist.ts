/** Longest artist name accepted anywhere: the editor, imported files and shared links. */
export const MAX_ARTIST_NAME_LENGTH = 40

/** The one place that decides what a valid artist name looks like. Returns "" when nothing usable is left. */
export function normalizeArtistName(raw: string): string {
  return raw.trim().slice(0, MAX_ARTIST_NAME_LENGTH).toUpperCase()
}
