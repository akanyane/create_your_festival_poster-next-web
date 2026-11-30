import { useEffect, useRef } from "react"

/** Page atmosphere: a spotlight that follows the pointer, a vignette and film grain. Purely decorative. */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Written straight to CSS variables so moving the mouse never re-renders React.
    const onMove = (e: PointerEvent) => {
      el.style.setProperty("--mx", `${e.clientX}px`)
      el.style.setProperty("--my", `${e.clientY}px`)
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  return (
    <>
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(520px circle at var(--mx, 50%) var(--my, 20%), rgba(230,255,77,0.07), transparent 65%), radial-gradient(ellipse at 50% 120%, rgba(255,77,141,0.08), transparent 55%)",
        }}
      />
      <div className="grain" aria-hidden="true" />
    </>
  )
}
