"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight, CheckCircle2, Download, SkipForward, XCircle } from "lucide-react";
import VirtualQueue from "./virtual-queue";
import { fetchAllSubmissions, updateSubmission, type Submission } from "@/app/lib/api";

type Status = "pending" | "verified" | "unverified";
type Filter = "all" | Status;

type Item = {
  id: number;            // backend id
  src: string;           // presigned image URL
  name?: string;         // optional label
  type: string;          // pollution_type from backend
  status: Status;        // derived from is_verified
};

const statusFromIsVerified = (v: boolean | null): Status =>
  v === true ? "verified" : v === false ? "unverified" : "pending";

const POLLUTION_TYPES = [
    'Open waste Burning Site',
    'Coal Plant',
    'Steel Plant',
    'Solid Waste',
    'Cement Plant',
    'Oil and Gas Refinery',
    'Paper and Pulp Plant',
    'Brick Kiln',
    'Others',
  ] as const;

export default function ReviewOne() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditingType, setIsEditingType] = useState(false);
  const [typeDraft, setTypeDraft] = useState("");


  // Fetch from FastAPI on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data: Submission[] = await fetchAllSubmissions();
        if (cancelled) return;
        const mapped: Item[] = data.map((s) => ({
          id: s.id,
          src: s.image_url,
          name: `ID ${s.id}`,
          type: s.pollution_type,
          status: statusFromIsVerified(s.is_verified),
        }));
        setItems(mapped);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load submissions");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const [filter, setFilter] = useState<Filter>("all");
  const [cursor, setCursor] = useState(0);

  const counts = useMemo(() => {
    const verified = items.filter((i) => i.status === "verified").length;
    const unverified = items.filter((i) => i.status === "unverified").length;
    const pending = items.filter((i) => i.status === "pending").length;
    return { total: items.length, verified, unverified, pending };
  }, [items]);

  const filteredIndices = useMemo(() => {
    const indices: number[] = [];
    items.forEach((it, i) => {
      if (filter === "all" || it.status === filter) indices.push(i);
    });
    return indices;
  }, [filter, items]);

  useEffect(() => {
    if (cursor >= filteredIndices.length) {
      setCursor(Math.max(0, filteredIndices.length - 1));
    }
  }, [cursor, filteredIndices.length]);

  const currentIndexGlobal = filteredIndices[cursor];
  const current = items[currentIndexGlobal];

  useEffect(() => {
  setIsEditingType(false);
  setTypeDraft(current?.type ?? "");
}, [current?.id]);


  const go = useCallback(
    (nextIndexInFiltered: number) => {
      if (filteredIndices.length === 0) return;
      const n = ((nextIndexInFiltered % filteredIndices.length) + filteredIndices.length) % filteredIndices.length;
      setCursor(n);
    },
    [filteredIndices.length]
  );

  const next = useCallback(() => go(cursor + 1), [cursor, go]);
  const prev = useCallback(() => go(cursor - 1), [cursor, go]);

  // Save to backend + optimistic UI
  const applyStatus = useCallback(
    async (status: Status, advance = true) => {
      if (currentIndexGlobal == null) return;
      const item = items[currentIndexGlobal];
      if (!item) return;

      // optimistic update
      const prevItems = items;
      const nextItems = items.map((it, i) => (i === currentIndexGlobal ? { ...it, status } : it));
      setItems(nextItems);

      try {
        // translate back to is_verified for API
        const is_verified = status === "verified" ? true : status === "unverified" ? false : null;
        await updateSubmission({ submission_id: item.id, is_verified });
      } catch (e) {
        // rollback on failure
        setItems(prevItems);
        console.error(e);
        return;
      }

      if (!advance) return;

      // recompute filtered after the change to decide where to move
      const recomputedFiltered = nextItems
        .map((it, i) => ({ i, it }))
        .filter(({ it }) => filter === "all" || it.status === filter)
        .map(({ i }) => i);

      const stillVisible = recomputedFiltered.indexOf(currentIndexGlobal) !== -1;
      if (filter !== "all" && !stillVisible) {
        setCursor((c) => (c >= recomputedFiltered.length ? Math.max(0, recomputedFiltered.length - 1) : c));
      } else {
        setCursor((c) => {
          if (recomputedFiltered.length === 0) return 0;
          return (((c + 1) % recomputedFiltered.length) + recomputedFiltered.length) % recomputedFiltered.length;
        });
      }
    },
    [currentIndexGlobal, filter, items]
  );

  const saveType = useCallback(async () => {
  if (currentIndexGlobal == null) return;
  const item = items[currentIndexGlobal];
  if (!item) return;
  const nextType = typeDraft.trim();
  if (!nextType) return;

  // optimistic update
  const prevItems = items;
  const nextItems = items.map((it, i) =>
    i === currentIndexGlobal ? { ...it, type: nextType } : it
  );
  setItems(nextItems);
  setIsEditingType(false);

  try {
    await updateSubmission({ submission_id: item.id, pollution_type: nextType });
  } catch (e) {
    console.error(e);
    // rollback on failure
    setItems(prevItems);
    setIsEditingType(true);
  }
}, [items, currentIndexGlobal, typeDraft]);


  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "v") applyStatus("verified");
      if (k === "u") applyStatus("unverified");
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [applyStatus, next, prev]);

  const exportDecisions = useCallback(() => {
    const data = items.map(({ id, name, src, type, status }) => ({ id, name, src, type, status }));
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "greencheck-decisions.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [items]);

  // Render
  if (loading) {
    return <div className="text-white/80">Loading submissions…</div>;
  }
  if (error) {
    return <div className="text-red-200">Error: {error}</div>;
  }
  if (items.length === 0) {
    return <div className="text-white/70">No submissions yet.</div>;
  }

  return (
  <div className="grid gap-4 md:grid-cols-[1fr_300px]">
    {/* Left: single image stage and controls */}
    <div className="grid gap-4">
      {/* Filter bar and actions */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterButton active={filter === "all"} onClick={() => setFilter("all")} label={`All (${counts.total})`} />
        <FilterButton active={filter === "pending"} onClick={() => setFilter("pending")} label={`Pending (${counts.pending})`} />
        <FilterButton active={filter === "verified"} onClick={() => setFilter("verified")} label={`Verified (${counts.verified})`} />
        <FilterButton active={filter === "unverified"} onClick={() => setFilter("unverified")} label={`Unverified (${counts.unverified})`} />

        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/15" onClick={exportDecisions}>
            <Download className="mr-2 h-4 w-4" />
            Export decisions
          </Button>
        </div>
      </div>

      {/* Stage */}
      <div className={cn("relative overflow-hidden rounded-xl border", "border-white/10 bg-black/20")}>
        {/* Progress chip */}
        <div className="absolute right-3 top-3 z-20 rounded-full border border-white/10 bg-black/30 px-2 py-1 text-xs text-white/80 backdrop-blur">
          {filteredIndices.length > 0 ? `${cursor + 1} / ${filteredIndices.length}` : "0 / 0"}
        </div>

        {/* Status + Type badges */}
        <div className="absolute left-3 top-3 z-20 flex gap-2">
          {current ? (
            <>
              <Badge
                className={cn(
                  "backdrop-blur",
                  current.status === "verified"
                    ? "bg-emerald-400/20 text-emerald-100"
                    : current.status === "unverified"
                    ? "bg-white/15 text-white"
                    : "bg-white/10 text-white"
                )}
              >
                {current.status}
              </Badge>
              <Badge className="bg-white/10 text-white backdrop-blur">{current.type}</Badge>
            </>
          ) : null}
        </div>

        {/* Fixed-height image area so controls never get covered */}
        <div className="relative h-[62vh] md:h-[66vh]">
          {current ? (
            <Image
              src={current.src || "/placeholder.svg?height=800&width=1200&query=pollution+photo"}
              alt={current.name ? `Pollution photo: ${current.name}` : "Crowdsourced pollution photo"}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 900px"
              quality={70}
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-white/70">No items in this view</div>
          )}
        </div>

        {/* Bottom controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/40 via-black/10 to-transparent p-3">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-white/90 hover:bg-white/10" onClick={prev} aria-label="Previous">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white/90 hover:bg-white/10" onClick={next} aria-label="Next">
              <ArrowRight className="h-5 w-5" />
            </Button>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                className={cn("border-white/20 bg-white/10 text-white hover:bg-white/15")}
                onClick={() => go(cursor + 1)}
              >
                <SkipForward className="mr-2 h-4 w-4" />
                Skip
              </Button>
              <Button
                variant="outline"
                className={cn(
                  "border-white/20 bg-white/10 text-white hover:bg-white/15",
                  current?.status === "unverified" && "bg-white/20"
                )}
                onClick={() => applyStatus("unverified")}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Unverify (U)
              </Button>
              <Button
                className={cn(
                  "bg-emerald-500 text-emerald-950 hover:bg-emerald-400",
                  current?.status === "verified" && "bg-emerald-400"
                )}
                onClick={() => applyStatus("verified")}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Verify (V)
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Meta card */}
      <Card className="border-white/10 bg-white/5">
        <CardContent className="p-3 text-xs text-white/80">
          {current ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="font-medium text-white/90">{current.name}</div>

              <Separator orientation="vertical" className="h-4 bg-white/15" />
              <div>ID: {current.id}</div>

              <Separator orientation="vertical" className="h-4 bg-white/15" />
              {/* ---- Editable Type ---- */}
              <div className="flex items-center gap-2">
                <span>Type:</span>

                {!isEditingType ? (
                  <>
                    <span className="rounded bg-white/10 px-2 py-0.5 text-white">{current.type}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 px-2 border-white/20 bg-white/10 text-white hover:bg-white/15"
                      onClick={() => {
                        setTypeDraft(current.type ?? "");
                        setIsEditingType(true);
                      }}
                    >
                      Rename
                    </Button>
                  </>
                ) : (
                  <>
                    <select
                    className="h-7 rounded border border-white/20 bg-black px-2 text-white outline-none"
                    value={typeDraft}
                    onChange={(e) => setTypeDraft(e.target.value)}
                  >
                    {POLLUTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    </select>

                    <Button
                      size="sm"
                      className="h-6 px-2 bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
                      onClick={saveType}
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-white/80 hover:bg-white/10"
                      onClick={() => {
                        setIsEditingType(false);
                        setTypeDraft(current.type ?? "");
                      }}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </div>
              {/* ---- /Editable Type ---- */}

              <Separator orientation="vertical" className="h-4 bg-white/15" />
              <div>Status: {current.status}</div>
            </div>
          ) : (
            <div>No selection</div>
          )}
        </CardContent>
      </Card>
    </div>

    {/* Right: virtualized queue */}
    <aside className="flex min-h-full flex-col">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/90">Queue</h2>
        <span className="text-xs text-white/60">{filteredIndices.length} items</span>
      </div>
      <Separator className="bg-white/10" />
      <div className="mt-3">
        <VirtualQueue
          items={filteredIndices.map((gi) => {
            const it = items[gi];
            return { ...it, id: it.id.toString() } as any; // VirtualQueue expects string ids
          })}
          currentId={current ? current.id.toString() : undefined}
          onSelect={(id) => {
            const pos = filteredIndices.findIndex((gi) => items[gi].id.toString() === id);
            if (pos >= 0) setCursor(pos);
          }}
        />
      </div>
      <Separator className="my-3 bg-white/10" />
      <Card className="border-white/10 bg-white/5">
        <CardContent className="p-3 text-xs text-white/70">
          <div className="mb-1 font-medium text-white/90">Shortcuts</div>
          <ul className="list-disc space-y-1 pl-4">
            <li>V = Verify, U = Unverify</li>
            <li>← / → to navigate</li>
            <li>Queue is virtualized for thousands of items</li>
          </ul>
        </CardContent>
      </Card>
    </aside>
  </div>
);


function FilterButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <Button
      variant="secondary"
      onClick={onClick}
      className={cn(
        "h-8 rounded-full border border-white/15 bg-white/10 px-3 text-white hover:bg-white/15",
        active && "bg-white/20"
      )}
    >
      {label}
    </Button>
  );
}
}
