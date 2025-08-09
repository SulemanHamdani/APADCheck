"use client";
import { useEffect, useState } from "react";
import Background from "@/components/background";
import { AccessGate } from "@/components/access-gate";
import ReviewOne from "@/components/review-one";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function AppShell() {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const r = await fetch("/api/access", { method: "GET", cache: "no-store" });
        const j = await r.json();
        if (!cancel) setUnlocked(Boolean(j?.ok));
      } catch {
        // ignore; will show gate
      } finally {
        if (!cancel) setChecking(false);
      }
    })();
    return () => { cancel = true; };
  }, []);

  return (
    <main className="relative min-h-dvh">
      <Background />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:py-10">
        <header className="mb-6 flex items-center gap-3 sm:mb-8">
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl border","border-white/10 bg-white/5 backdrop-blur")} aria-hidden>
            <span className="text-sm font-semibold text-white">GC</span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">APADCheck</h1>
            <p className="text-xs text-white/70">Verify crowdsourced pollution photos</p>
          </div>
          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20">:)</Badge>
          </div>
        </header>

        <section
          className="rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-xl shadow-[0_10px_50px_-12px_rgba(0,0,0,0.45)] sm:p-4"
          aria-label={unlocked ? "Review" : "Access gate"}
        >
          {checking ? (
            <div className="text-white/70">Checking access…</div>
          ) : unlocked ? (
            <ReviewOne />
          ) : (
            <AccessGate onUnlock={() => setUnlocked(true)} />
          )}
        </section>
      </div>
    </main>
  );
}
