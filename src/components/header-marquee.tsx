interface HeaderMarqueeProps {
  name: string
  date: string
  location: string
}

/** The ticker strip across the top. It reads the poster's own details, so it always feels like your festival. */
export function HeaderMarquee({ name, date, location }: HeaderMarqueeProps) {
  const text = [name, date, location, "Live lineup"].filter(Boolean).join("  ✦  ")
  const half = `${text}  ✦  `.repeat(5)

  return (
    <div className="marquee relative z-20 flex h-9 items-center overflow-hidden border-b border-black bg-primary font-label text-[0.7rem] font-bold uppercase tracking-[0.25em] text-primary-foreground">
      <div className="marquee-track flex w-max whitespace-pre">
        <span>{half}</span>
        <span aria-hidden="true">{half}</span>
      </div>
    </div>
  )
}
