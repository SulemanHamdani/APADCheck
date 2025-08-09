"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { demoImages } from "@/lib/demo-images"
import { CheckCircle2, XCircle, Download } from "lucide-react"

type Status = "pending" | "verified" | "unverified"
type Filter = "all" | Status

type Item = {
  id: string
  src: string
  name?: string
  status: Status
}

export default function ImageQueue() {
  const [items, setItems] = useState<Item[]>(
    demoImages.map((src, i) => ({ id: `demo-${i + 1}`, src, name: `Demo ${i + 1}`, status: "pending" })),
  )
  const [filter, setFilter] = useState<Filter>("all")

  const counts = useMemo(() => {
    const verified = items.filter((i) => i.status === "verified").length
    const unverified = items.filter((i) => i.status === "unverified").length
    const pending = items.filter((i) => i.status === "pending").length
    return { total: items.length, verified, unverified, pending }
  }, [items])

  const filtered = useMemo(() => {
    if (filter === "all") return items
    return items.filter((i) => i.status === filter)
  }, [filter, items])

  const mark = (id: string, status: Status) => {
    setItems((arr) => arr.map((it) => (it.id === id ? { ...it, status } : it)))
  }

  const exportDecisions = () => {
    const data = items.map(({ id, name, src, status }) => ({ id, name, src, status }))
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "greencheck-decisions.json"
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="grid gap-4">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterButton active={filter === "all"} onClick={() => setFilter("all")} label={`All (${counts.total})`} />
        <FilterButton
          active={filter === "pending"}
          onClick={() => setFilter("pending")}
          label={`Pending (${counts.pending})`}
        />
        <FilterButton
          active={filter === "verified"}
          onClick={() => setFilter("verified")}
          label={`Verified (${counts.verified})`}
        />
        <FilterButton
          active={filter === "unverified"}
          onClick={() => setFilter("unverified")}
          label={`Unverified (${counts.unverified})`}
        />

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            className="border-white/30 bg-white/10 text-white hover:bg-white/15"
            onClick={exportDecisions}
          >
            <Download className="mr-2 h-4 w-4" />
            Export decisions (.json)
          </Button>
        </div>
      </div>

      {/* Queue grid only */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {filtered.map((it) => (
          <div
            key={it.id}
            className={cn("group relative overflow-hidden rounded-lg border", "border-white/10 bg-black/20")}
          >
            {/* Thumbnail container must be relative when using Image with fill */}
            <div className="relative h-36 w-full sm:h-40">
              <Image
                src={it.src || "/placeholder.svg?height=300&width=400&query=pollution+photo"}
                alt={it.name ? `Queue item: ${it.name}` : "Queue item"}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                className="object-cover"
                priority
              />
            </div>

            <div className="absolute left-2 top-2">
              <Badge
                className={cn(
                  "px-2 py-0.5 text-[11px] leading-5 backdrop-blur",
                  it.status === "verified"
                    ? "bg-emerald-400/20 text-emerald-100"
                    : it.status === "unverified"
                      ? "bg-white/20 text-white"
                      : "bg-white/10 text-white",
                )}
              >
                {it.status}
              </Badge>
            </div>

            <div className="flex items-center justify-between gap-2 p-2">
              <div className="truncate text-sm text-white/90">{it.name ?? "Untitled"}</div>
            </div>

            <div className="flex gap-2 p-2 pt-0">
              <Button
                variant="outline"
                className={cn(
                  "h-8 flex-1 border-white/20 bg-white/10 text-white hover:bg-white/15",
                  it.status === "unverified" && "bg-white/20",
                )}
                onClick={() => mark(it.id, "unverified")}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Unverify
              </Button>
              <Button
                className={cn(
                  "h-8 flex-1 bg-emerald-500 text-emerald-950 hover:bg-emerald-400",
                  it.status === "verified" && "bg-emerald-400",
                )}
                onClick={() => mark(it.id, "verified")}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Verify
              </Button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-lg border border-white/10 bg-black/20 p-6 text-center text-white/70">
            No items match this filter.
          </div>
        )}
      </div>
    </div>
  )
}

function FilterButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <Button
      variant="secondary"
      onClick={onClick}
      className={cn(
        "h-8 rounded-full border border-white/15 bg-white/10 px-3 text-white hover:bg-white/15",
        active && "bg-white/20",
      )}
    >
      {label}
    </Button>
  )
}
