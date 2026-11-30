import { type CSSProperties, memo, type ReactNode, useLayoutEffect, useRef } from "react"
import { readableOn } from "@/lib/color"
import { getFont } from "@/lib/fonts"
import { type DayStyle, getTemplate, type TitleEffect } from "@/lib/templates"
import type { Artist, PosterDoc } from "@/types/poster"
import { Decor, PatternOverlay } from "./decor"

export const POSTER_W = 800
export const POSTER_H = 1200

function titleSize(name: string, scale: number) {
  const len = name.length
  const base = len <= 10 ? 130 : len <= 16 ? 104 : len <= 22 ? 84 : 68
  return Math.round(base * scale)
}

function titleShadow(effect: TitleEffect, accent: string): string | undefined {
  switch (effect) {
    case "neon":
      return `0 0 6px ${accent}, 0 0 22px ${accent}, 0 0 46px ${accent}`
    case "retro":
      return `5px 5px 0 ${accent}, 10px 10px 0 rgba(0,0,0,0.22)`
    case "glitch":
      return `4px 0 0 ${accent}, -4px 0 0 rgba(255,0,90,0.85)`
    case "shadow":
      return "0 6px 24px rgba(0,0,0,0.45)"
    default:
      return undefined
  }
}

function footerSize(len: number): CSSProperties {
  if (len > 22) return { fontSize: 13, letterSpacing: "0.1em" }
  if (len > 14) return { fontSize: 15, letterSpacing: "0.14em" }
  return { fontSize: 18, letterSpacing: "0.2em" }
}

function artistSizing(days: number) {
  if (days === 1) return { base: 64, step: 5, min: 34, gap: 14 }
  if (days === 2) return { base: 52, step: 4, min: 28, gap: 12 }
  return { base: 40, step: 3, min: 22, gap: 8 }
}

function DayHeading({
  day,
  style,
  accent,
  text,
  font,
}: {
  day: number
  style: DayStyle
  accent: string
  text: string
  font: string
}) {
  const common: CSSProperties = {
    fontFamily: font,
    letterSpacing: "0.12em",
    fontSize: 22,
    marginBottom: 18,
    textAlign: "center",
  }
  switch (style) {
    case "pill":
      return (
        <div style={{ ...common, display: "flex", justifyContent: "center" }}>
          <span style={{ background: accent, color: readableOn(accent), padding: "6px 22px", borderRadius: 999 }}>
            DAY {day}
          </span>
        </div>
      )
    case "bracket":
      return <div style={{ ...common, color: accent }}>[ DAY {day} ]</div>
    case "solid":
      return <div style={{ ...common, background: accent, color: readableOn(accent), padding: "6px 0" }}>DAY {day}</div>
    default:
      return (
        <div style={{ ...common, color: text, borderBottom: `2px solid ${accent}`, paddingBottom: 8 }}>DAY {day}</div>
      )
  }
}

function ArtistLines({
  artists,
  days,
  heading,
  body,
  headingScale,
  text,
  accent,
}: {
  artists: Artist[]
  days: number
  heading: string
  body: string
  headingScale: number
  text: string
  accent: string
}) {
  const { base, step, min, gap } = artistSizing(days)
  // Very wide display faces would wrap headliner names, so shrink the headliner a little for them.
  const headlinerFactor = Math.min(1, headingScale + 0.1)
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap }}>
      {artists.map((artist, i) => (
        <div
          key={artist.id}
          style={{
            fontFamily: i === 0 ? heading : body,
            fontSize: i === 0 ? Math.round(base * headlinerFactor) : Math.max(min, base - i * step),
            fontWeight: i === 0 ? 800 : i < 3 ? 700 : 500,
            color: i === 0 ? accent : text,
            opacity: Math.max(0.78, 1 - i * 0.05),
            lineHeight: 1.15,
            textAlign: "center",
            letterSpacing: i === 0 ? "0.02em" : "0.04em",
          }}
        >
          {artist.name}
        </div>
      ))}
    </div>
  )
}

/**
 * Centers its content in the remaining space and scales it down (never up) when it would overflow,
 * so long names or a full lineup never push the footer off the poster.
 */
function FitToSpace({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  // Runs after every render. It writes the transform straight to the DOM (offsetHeight ignores transforms),
  // so there is no state update and no render loop.
  useLayoutEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return
    const scale = Math.min(1, outer.clientHeight / inner.offsetHeight, outer.clientWidth / inner.offsetWidth)
    inner.style.transform = scale < 1 ? `scale(${scale})` : "none"
  })

  return (
    <section
      ref={outerRef}
      style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      <div ref={innerRef} style={{ width: "100%", transformOrigin: "center" }}>
        {children}
      </div>
    </section>
  )
}

/** The poster at its fixed design size (800x1200). Scaling for display is handled by ScaledPoster. */
export const PosterCanvas = memo(function PosterCanvas({ doc }: { doc: PosterDoc }) {
  const template = getTemplate(doc.templateId)
  const heading = getFont(doc.headingFont)
  const body = getFont(doc.bodyFont)
  const { textColor: text, accentColor: accent } = doc

  const slug = doc.festivalName.toLowerCase().replace(/\s+/g, "")
  const days = Array.from({ length: doc.festivalDays }, (_, i) => i + 1)
  const oddLast = days.length > 1 && days.length % 2 === 1

  return (
    <div
      style={{
        position: "relative",
        width: POSTER_W,
        height: POSTER_H,
        overflow: "hidden",
        color: text,
        fontFamily: body.family,
        background: `linear-gradient(${doc.gradientAngle}deg, ${doc.backgroundColor1}, ${doc.backgroundColor2})`,
      }}
    >
      <Decor id={template.decor} accent={accent} text={text} />
      <PatternOverlay id={doc.pattern} text={text} />
      {template.frame && (
        <div
          style={{
            position: "absolute",
            inset: 26,
            border: `2px solid ${accent}`,
            opacity: 0.6,
            pointerEvents: "none",
          }}
        />
      )}

      <div
        style={{ position: "absolute", inset: 0, padding: "72px 64px 60px", display: "flex", flexDirection: "column" }}
      >
        <header style={{ textAlign: "center", marginBottom: 36 }}>
          <div
            style={{
              fontFamily: body.family,
              fontSize: 26,
              fontWeight: 600,
              letterSpacing: "0.32em",
              marginBottom: 18,
            }}
          >
            {doc.festivalDate}
          </div>
          <h1
            style={{
              fontFamily: heading.family,
              fontSize: titleSize(doc.festivalName, heading.titleScale),
              lineHeight: 1,
              fontWeight: 400,
              margin: 0,
              wordBreak: "break-word",
              color: text,
              textShadow: titleShadow(template.titleEffect, accent),
            }}
          >
            {doc.festivalName}
          </h1>
          <div
            style={{ fontFamily: body.family, fontSize: 28, fontWeight: 500, letterSpacing: "0.18em", marginTop: 22 }}
          >
            {doc.festivalLocation}
          </div>
          {doc.tagline && (
            <div
              style={{
                fontFamily: body.family,
                fontSize: 18,
                letterSpacing: "0.3em",
                marginTop: 12,
                color: accent,
                fontWeight: 600,
              }}
            >
              {doc.tagline}
            </div>
          )}
        </header>

        <FitToSpace>
          {days.length > 1 ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 48, rowGap: 36, width: "100%" }}>
              {days.map((day, idx) => (
                <div
                  key={day}
                  style={
                    oddLast && idx === days.length - 1
                      ? { gridColumn: "1 / span 2", width: "50%", justifySelf: "center" }
                      : undefined
                  }
                >
                  <DayHeading day={day} style={template.dayStyle} accent={accent} text={text} font={heading.family} />
                  <ArtistLines
                    artists={doc.artists.filter((a) => a.day === day)}
                    days={days.length}
                    heading={heading.family}
                    body={body.family}
                    headingScale={heading.titleScale}
                    text={text}
                    accent={accent}
                  />
                </div>
              ))}
            </div>
          ) : (
            <ArtistLines
              artists={doc.artists.filter((a) => a.day === 1)}
              days={1}
              heading={heading.family}
              body={body.family}
              headingScale={heading.titleScale}
              text={text}
              accent={accent}
            />
          )}
        </FitToSpace>

        <footer style={{ textAlign: "center", ...footerSize(slug.length), opacity: 0.85, paddingTop: 24 }}>
          WWW.{slug.toUpperCase()}.COM &nbsp;|&nbsp; @{slug.toUpperCase()}
        </footer>
      </div>
    </div>
  )
})
