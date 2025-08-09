"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Download, Upload } from "lucide-react"
import { demoImages } from "@/lib/demo-images"

type Status = "pending" | "verified" | "unverified"

type Item = {
  id: string
  src: string
  name?: string
  status: Status
}

export default function VerifyWorkbench() {
  const [items, setItems] = useState<Item[]>(
    demoImages.map((src, i) => ({
      id: `demo-${i + 1}`,
      src,
      name: `Demo ${i + 1}`,
      status: "pending",
    })),
  )
  const [idx, setIdx] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const objectUrlsRef = useRef<string[]>([])

  const current = items[idx]

  const counts = useMemo(() => {
    return {
      total: items.length,
      verified: items.filter((i) => i.status === "verified").length,
      unverified: items.filter((i) => i.status === "unverified").length,
      pending: items.filter((i) => i.status === "pending").length,
    }
  }, [items])

  const go = useCallback(
    (next: number) => {
      if (items.length === 0) return
      const n = ((next % items.length) + items.length) % items.length
      setIdx(n)
    },
    [items.length],
  )

  const next = useCallback(() => go(idx + 1), [go, idx])
  const prev = useCallback(() => go(idx - 1), [go, idx])

  const setStatus = useCallback(
    (status: Status) => {
      setItems((arr) => {
        const copy = [...arr]
        if (!copy[idx]) return arr
        copy[idx] = { ...copy[idx], status }
        return copy
      })
      // Auto-advance if there are more items
      setTimeout(() => {
        if (idx < items.length - 1) {
          setIdx((i) => i + 1)
        }
      }, 80)
    },
    [idx, items.length],
  )

  // Keyboard shortcuts: V = verify, X = unverify, arrows navigate
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "v") setStatus("verified")
      if (e.key.toLowerCase() === "x") setStatus("unverified")
      if (e.key === "ArrowRight") next()
      if (e.key === "ArrowLeft") prev()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [next, prev, setStatus])

  // Uploads
  const onFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return
    const newItems: Item[] = []
    Array.from(files).forEach((file, i) => {
      const url = URL.createObjectURL(file)
      objectUrlsRef.current.push(url)
      newItems.push({
        id: `upload-${Date.now()}-${i}`,
        src: url,
        name: file.name,
        status: "pending",
      })
    })
    setItems((prev) => [...prev, ...newItems])
    setIdx((prevIdx) => (prevIdx === -1 ? 0 : prevIdx))
  }, [])

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [])

  // Drag and drop
  const dropRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = dropRef.current
    if (!el) return
    const prevent = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }
    const onDrop = (e: DragEvent) => {
      prevent(e)
      onFiles(e.dataTransfer?.files ?? null)
    }
    el.addEventListener("dragover", prevent)
    el.addEventListener("drop", onDrop)
    return () => {
      el.removeEventListener("dragover", prevent)
      el.removeEventListener("drop", onDrop)
    }
  }, [onFiles])

  const exportDecisions = useCallback(() => {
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
  }, [items])

  return (
    <TooltipProvider delayDuration={150}>
      <div className="grid gap-4 sm:grid-cols-[1fr_280px]">
        {/* Main stage */}
        <div className="grid gap-4">
          <div
            ref={dropRef}
            className={cn("relative overflow-hidden rounded-xl border", "border-white/10 bg-black/20", "group")}
          >
            <div className="absolute inset-0 z-10 hidden place-items-center group-[&:has(>div[data-empty='true'])]:grid">
              <div className="text-center">
                <p className="text-sm font-medium text-white/90">Drag & drop images to review</p>
                <p className="text-xs text-white/60">or click the upload button</p>
              </div>
            </div>

            <div data-empty={items.length === 0} className="relative h-[10vh] md:h-[10vh]">
            {current ? (
              <Image
                src={current.src || "/placeholder.svg"}
                alt={current.name ? `Pollution photo: ${current.name}` : "Crowdsourced pollution photo"}
                fill
                className="object-contain"
                /* smaller, responsive delivery from Next/Image */
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 700px"
                quality={70}
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-white/70">No images loaded</div>
            )}
          </div>

            {/* Top-left chip */}
            <div className="pointer-events-none absolute left-3 top-3 z-20">
              {current ? (
                <Badge
                  className={cn(
                    "backdrop-blur",
                    current.status === "verified"
                      ? "bg-emerald-400/20 text-emerald-100"
                      : current.status === "unverified"
                        ? "bg-white/15 text-white"
                        : "bg-white/10 text-white",
                  )}
                >
                  {current.status}
                </Badge>
              ) : null}
            </div>

            {/* Top-right pagination */}
            <div className="absolute right-3 top-3 z-20">
              <div className="rounded-full border border-white/10 bg-black/30 px-2 py-1 text-xs text-white/80 backdrop-blur">
                {items.length > 0 ? `${idx + 1} / ${items.length}` : "0 / 0"}
              </div>
            </div>

            {/* Bottom controls overlay */}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/40 via-black/10 to-transparent p-3">
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white/90 hover:bg-white/10"
                      onClick={prev}
                      aria-label="Previous"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Previous (←)</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white/90 hover:bg-white/10"
                      onClick={next}
                      aria-label="Next"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Next (→)</TooltipContent>
                </Tooltip>

                <div className="ml-auto flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "border-white/20 bg-white/10 text-white hover:bg-white/15",
                          "data-[state=active]:bg-white/20",
                        )}
                        onClick={() => setStatus("unverified")}
                        aria-label="Mark unverified"
                        data-state={current?.status === "unverified" ? "active" : "idle"}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Unverify (X)
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Mark as unverified</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
                        onClick={() => setStatus("verified")}
                        aria-label="Mark verified"
                      >
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Verify (V)
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Mark as verified</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>

          {/* Upload + Export row */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
            <Button
              variant="secondary"
              className="bg-white/80 text-gray-900 hover:bg-white"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload images
            </Button>
            <Button
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/15"
              onClick={exportDecisions}
            >
              <Download className="mr-2 h-4 w-4" />
              Export decisions (.json)
            </Button>
            <div className="ml-auto flex items-center gap-3 text-sm text-white/80">
              <span className="rounded-full bg-white/10 px-2 py-1">Total {counts.total}</span>
              <span className="rounded-full bg-emerald-400/20 px-2 py-1 text-emerald-100">
                Verified {counts.verified}
              </span>
              <span className="rounded-full bg-white/10 px-2 py-1">Unverified {counts.unverified}</span>
              <span className="rounded-full bg-white/10 px-2 py-1">Pending {counts.pending}</span>
            </div>
          </div>
        </div>

        {/* Right column: queue */}
        <aside className="flex min-h-full flex-col">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white/90">Queue</h2>
            <span className="text-xs text-white/60">{items.length} items</span>
          </div>
          <Separator className="bg-white/10" />
          <ScrollArea className="mt-3 h-[520px]">
            <div className="grid grid-cols-2 gap-2">
              {items.map((it, i) => (
                <button
                  key={it.id}
                  onClick={() => setIdx(i)}
                  className={cn(
                    "group relative overflow-hidden rounded-md border",
                    i === idx ? "border-emerald-300/50" : "border-white/10",
                    "bg-black/20",
                  )}
                  aria-label={`Open item ${i + 1}`}
                >
                  <div className="relative h-24 w-full">
                    <Image
                      src={it.src || "/placeholder.svg"}
                      alt={it.name ? `Thumbnail ${it.name}` : "Thumbnail"}
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                  </div>
                  <div className="absolute left-1 top-1">
                    <Badge
                      className={cn(
                        "px-1.5 py-0 text-[10px] leading-4 backdrop-blur",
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
                </button>
              ))}
            </div>
          </ScrollArea>
          <Separator className="my-3 bg-white/10" />
          <Card className="border-white/10 bg-white/5">
            <CardContent className="p-3 text-xs text-white/70">
              <div className="mb-1 font-medium text-white/90">Tips</div>
              <ul className="list-disc space-y-1 pl-4">
                <li>V = Verify, X = Unverify</li>
                <li>← / → to navigate</li>
                <li>Drag & drop or Upload images</li>
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </TooltipProvider>
  )
}
