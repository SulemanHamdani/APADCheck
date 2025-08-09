"use client"

import { useRef } from "react"
import Image from "next/image"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Status = "pending" | "verified" | "unverified"

type QueueItem = {
  id: string
  src: string
  name?: string
  type: string
  status: Status
}

export default function VirtualQueue({
  items,
  currentId,
  onSelect,
  height = 520,
}: {
  items: QueueItem[]
  currentId?: string
  onSelect: (id: string) => void
  height?: number
}) {
  const parentRef = useRef<HTMLDivElement>(null)

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 112, // item height estimate
    overscan: 8,
  })

  const virtualItems = rowVirtualizer.getVirtualItems()
  const totalSize = rowVirtualizer.getTotalSize()

  return (
    <div
      ref={parentRef}
      className="relative w-full overflow-auto rounded-lg border border-white/10 bg-black/20"
      style={{ height }}
    >
      <div style={{ height: totalSize, width: "100%", position: "relative" }}>
        {virtualItems.map((vi) => {
          const it = items[vi.index]
          const active = it.id === currentId
          return (
            <button
            key={it.id}
            onClick={() => onSelect(it.id)}
            className={cn(
              "absolute left-0 right-0 m-2 grid grid-cols-[96px_1fr] items-center gap-3 rounded-md border p-2 text-left overflow-hidden",
              active ? "border-emerald-300/50 bg-white/10" : "border-white/10 bg-black/20",
            )}

              style={{ top: 0, transform: `translateY(${vi.start}px)` }}
              aria-label={`Open ${it.name ?? "item"}`}
            >
              <div className="relative h-16 w-24 overflow-hidden rounded">
                {/* Parent is relative so Image with fill works correctly */}
                <Image
                  src={it.src || "/placeholder.svg?height=200&width=300&query=thumb"}
                  alt={it.name ?? "Thumbnail"}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm text-white/90">{it.name ?? "Untitled"}</div>
                <div className="mt-1 flex items-center gap-2 min-w-0">
                <Badge
                  className={cn(
                    "px-1.5 py-0 text-[10px] leading-4 backdrop-blur shrink-0",
                    it.status === "verified"
                      ? "bg-emerald-400/20 text-emerald-100"
                      : it.status === "unverified"
                      ? "bg-white/20 text-white"
                      : "bg-white/10 text-white",
                  )}
                >
                  {it.status}
                </Badge>

                {/* clamp long type labels */}
                <div className="min-w-0">
                  <Badge className="px-1.5 py-0 text-[10px] leading-4 text-white/90 whitespace-normal break-words">
                    {it.type}
                  </Badge>
                </div>
              </div>

              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
