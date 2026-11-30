import type { ReactNode } from "react"
import type { DecorId } from "@/lib/templates"
import type { PatternId } from "@/types/poster"

interface DecorProps {
  accent: string
  text: string
}

/** Decorative artwork, hidden from assistive technology. */
function DecorSvg({
  children,
  preserveAspectRatio = "xMidYMid slice",
}: {
  children: ReactNode
  preserveAspectRatio?: string
}) {
  return (
    <svg
      viewBox="0 0 800 1200"
      preserveAspectRatio={preserveAspectRatio}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function Sunset({ text }: DecorProps) {
  return (
    <DecorSvg>
      <defs>
        <clipPath id="sun-clip">
          <rect x="0" y="760" width="800" height="440" />
        </clipPath>
      </defs>
      <g clipPath="url(#sun-clip)">
        <circle cx="400" cy="1010" r="250" fill={text} opacity="0.22" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x="140" y={1010 - 20 + i * 34} width="520" height={4 + i * 3} fill="#000" opacity="0.1" />
        ))}
      </g>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M0 ${1100 + i * 30} Q 100 ${1070 + i * 30} 200 ${1100 + i * 30} T 400 ${1100 + i * 30} T 600 ${1100 + i * 30} T 800 ${1100 + i * 30}`}
          stroke={text}
          strokeOpacity={0.35 - i * 0.08}
          strokeWidth="3"
          fill="none"
        />
      ))}
      <circle cx="90" cy="110" r="46" fill={text} opacity="0.18" />
      <circle cx="720" cy="170" r="22" fill={text} opacity="0.2" />
    </DecorSvg>
  )
}

function Synth({ accent, text }: DecorProps) {
  const stars = [
    [70, 90],
    [180, 40],
    [330, 120],
    [470, 60],
    [610, 130],
    [740, 70],
    [120, 220],
    [690, 250],
    [540, 30],
    [260, 200],
  ]
  return (
    <DecorSvg>
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2} fill={text} opacity="0.8" />
      ))}
      <circle cx="400" cy="900" r="180" fill={accent} opacity="0.14" />
      <circle cx="400" cy="900" r="120" fill={accent} opacity="0.18" />
      <g stroke={accent} strokeWidth="2" opacity="0.65">
        <line x1="0" y1="930" x2="800" y2="930" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line
            key={`h${i}`}
            x1="0"
            x2="800"
            y1={950 + i * i * 6 + i * 14}
            y2={950 + i * i * 6 + i * 14}
            opacity={0.4 + i * 0.1}
          />
        ))}
        {Array.from({ length: 17 }, (_, i) => (
          <line key={`v${i}`} x1="400" y1="930" x2={(i - 8) * 130 + 400} y2="1200" />
        ))}
      </g>
    </DecorSvg>
  )
}

function Minimal({ accent, text }: DecorProps) {
  return (
    <DecorSvg>
      <line x1="64" y1="360" x2="736" y2="360" stroke={text} strokeOpacity="0.25" strokeWidth="1.5" />
      <line x1="64" y1="1110" x2="736" y2="1110" stroke={text} strokeOpacity="0.25" strokeWidth="1.5" />
      <circle cx="736" cy="64" r="14" fill={accent} />
      <rect x="64" y="50" width="28" height="28" fill="none" stroke={text} strokeOpacity="0.5" strokeWidth="2" />
    </DecorSvg>
  )
}

function Grunge({ accent, text }: DecorProps) {
  return (
    <DecorSvg>
      <rect x="-40" y="-10" width="360" height="56" fill={accent} opacity="0.85" transform="rotate(-8 140 20)" />
      <rect x="520" y="1130" width="360" height="56" fill={text} opacity="0.85" transform="rotate(-6 700 1160)" />
      {Array.from({ length: 9 }, (_, i) => (
        <line
          key={i}
          x1={40 + i * 90}
          y1={1000 + (i % 3) * 20}
          x2={90 + i * 90}
          y2={1130 + (i % 4) * 14}
          stroke={text}
          strokeOpacity="0.15"
          strokeWidth="2"
        />
      ))}
      <circle
        cx="710"
        cy="330"
        r="110"
        fill="none"
        stroke={accent}
        strokeWidth="6"
        opacity="0.55"
        strokeDasharray="14 10"
      />
    </DecorSvg>
  )
}

function Tropical({ accent, text }: DecorProps) {
  const leaf = (x: number, y: number, rot: number, s: number, o: number, fill: string) => (
    <ellipse
      key={`${x}-${y}`}
      cx={x}
      cy={y}
      rx={34 * s}
      ry={120 * s}
      fill={fill}
      opacity={o}
      transform={`rotate(${rot} ${x} ${y})`}
    />
  )
  return (
    <DecorSvg>
      {leaf(40, 1130, 25, 1.7, 0.28, text)}
      {leaf(120, 1180, 55, 1.3, 0.22, text)}
      {leaf(-10, 1020, -10, 1.2, 0.2, text)}
      {leaf(780, 1110, -30, 1.6, 0.28, text)}
      {leaf(700, 1190, -60, 1.3, 0.22, text)}
      <circle cx="680" cy="110" r="70" fill={accent} opacity="0.85" />
      <circle cx="680" cy="110" r="100" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="3" />
    </DecorSvg>
  )
}

function Cyber({ accent, text }: DecorProps) {
  return (
    <DecorSvg>
      <polygon points="0,0 260,0 0,260" fill={accent} opacity="0.9" />
      <polygon points="800,1200 540,1200 800,940" fill={accent} opacity="0.9" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={610 + i * 34}
          y="40"
          width="14"
          height="64"
          fill={accent}
          opacity={0.2 + i * 0.12}
          transform="skewX(-20)"
        />
      ))}
      <g stroke={text} strokeOpacity="0.5" strokeWidth="2" fill="none">
        <circle cx="90" cy="1090" r="34" />
        <line x1="90" y1="1040" x2="90" y2="1140" />
        <line x1="40" y1="1090" x2="140" y2="1090" />
      </g>
    </DecorSvg>
  )
}

const DECOR: Record<DecorId, (p: DecorProps) => React.ReactElement> = {
  sunset: Sunset,
  synth: Synth,
  minimal: Minimal,
  grunge: Grunge,
  tropical: Tropical,
  cyber: Cyber,
}

export function Decor({ id, accent, text }: DecorProps & { id: DecorId }) {
  const Component = DECOR[id]
  return <Component accent={accent} text={text} />
}

export function PatternOverlay({ id, text }: { id: PatternId; text: string }) {
  if (id === "none") return null
  return (
    <DecorSvg preserveAspectRatio="none">
      <defs>
        {id === "grid" && (
          <pattern id="p-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke={text} strokeOpacity="0.12" strokeWidth="1" />
          </pattern>
        )}
        {id === "halftone" && (
          <pattern id="p-halftone" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="11" cy="11" r="3.2" fill={text} fillOpacity="0.14" />
          </pattern>
        )}
        {id === "grain" && (
          <filter id="p-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        )}
      </defs>
      {id === "grid" && <rect width="800" height="1200" fill="url(#p-grid)" />}
      {id === "halftone" && <rect width="800" height="1200" fill="url(#p-halftone)" />}
      {id === "grain" && (
        <rect width="800" height="1200" filter="url(#p-grain)" opacity="0.22" style={{ mixBlendMode: "overlay" }} />
      )}
    </DecorSvg>
  )
}
