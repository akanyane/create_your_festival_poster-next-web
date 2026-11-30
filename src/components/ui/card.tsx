import type * as React from "react"

import { cn } from "@/lib/utils"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "relative flex flex-col rounded-2xl border border-border bg-card/90 text-card-foreground shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)] backdrop-blur-sm",
        className,
      )}
      {...props}
    />
  )
}

export { Card }
