import { FONTS } from "@/lib/fonts"
import { TEMPLATES } from "@/lib/templates"

/** A rotating sticker for the hero. The numbers come from the real template and font lists. */
export function SpinBadge({ className }: { className?: string }) {
  const text = `${TEMPLATES.length} looks ✦ ${FONTS.length} fonts ✦ png · jpg · pdf ✦ `

  return (
    <div aria-hidden="true" className={className}>
      <div className="spin-slow relative size-44 md:size-52">
        <svg viewBox="0 0 200 200" className="size-full" aria-hidden="true">
          <defs>
            <path id="badge-circle" d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" />
          </defs>
          <circle cx="100" cy="100" r="98" fill="none" stroke="var(--ink)" strokeOpacity="0.2" strokeDasharray="2 6" />
          <text fill="var(--ink)" style={{ fontFamily: "var(--font-label)", fontSize: 14, textTransform: "uppercase" }}>
            {/* textLength stretches the spacing so the phrase closes the circle (2π·78 ≈ 490) with no gap or overlap. */}
            <textPath href="#badge-circle" textLength="486" lengthAdjust="spacing">
              {text}
            </textPath>
          </text>
        </svg>
      </div>
      <div className="absolute inset-0 m-auto flex size-20 items-center justify-center rounded-full bg-primary text-4xl text-primary-foreground shadow-[4px_4px_0_0_var(--ink)]">
        ✦
      </div>
    </div>
  )
}
