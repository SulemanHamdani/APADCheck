// components/access-gate.tsx
"use client";

import { useCallback, useState } from "react";

type Props = { onUnlock: () => void };

export function AccessGate({ onUnlock }: Props) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);

    const r = await fetch("/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phrase: value }),
    });

    if (r.ok) onUnlock();
    else setError("Incorrect code word. Try again.");
  }, [value, onUnlock]);

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-md gap-3 p-2 text-white">
      <div className="mb-1">
        <h2 className="text-lg font-semibold">Enter code word</h2>
        <p className="text-sm text-white/70">Access is restricted. Please provide the shared code word.</p>
      </div>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Type code word…"
          className="border-white/20 bg-black/20 text-white placeholder:text-white/50 rounded-md px-3 py-2 outline-none"
          aria-label="Code word"
        />
        <button type="submit" className="rounded-md bg-emerald-500 px-3 py-2 text-emerald-950 hover:bg-emerald-400">
          Enter
        </button>
      </div>
      {error ? <div className="text-sm text-red-200">{error}</div> : null}
    </form>
  );
}
