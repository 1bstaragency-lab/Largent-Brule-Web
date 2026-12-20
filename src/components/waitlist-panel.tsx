"use client";

// Drop panel for the homepage gate: live waitlist count, limited capsule
// tag, 1-hour early access note, and the drop date in PST / EST.

import { useCallback, useEffect, useState } from "react";
import { LAUNCH_DATE } from "@/lib/countdown";

const WAITLIST_START = 641;

function timeIn(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

const DROP_DAY = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
})
  .format(LAUNCH_DATE)
  .toUpperCase();

const DROP_TIMES = `${timeIn(LAUNCH_DATE, "America/Los_Angeles")} PST / ${timeIn(LAUNCH_DATE, "America/New_York")} EST`;

// While someone stays on the page, the number climbs unevenly so it feels
// organic: usually one signup at a time, sometimes two or three together,
// with uneven pauses — short bursts, normal gaps and the odd quiet spell.
function nextJump() {
  const r = Math.random();
  return r < 0.8 ? 1 : r < 0.97 ? 2 : 3;
}

function nextPauseMs() {
  const r = Math.random();
  const between = (min: number, max: number) => min + Math.random() * (max - min);
  if (r < 0.15) return between(1500, 3000); // quick burst
  if (r < 0.8) return between(4000, 9000); // normal pace
  return between(10000, 16000); // quiet spell
}
// Highest number this browser has been shown, so a reload never makes
// the counter go backwards.
const SHOWN_KEY = "lb_waitlist_shown_641";

function readShown() {
  try {
    return Number(localStorage.getItem(SHOWN_KEY)) || 0;
  } catch {
    return 0;
  }
}

/**
 * Waitlist number: real signups (polled every 15s), plus a gradual climb
 * while the page is open. `bump` adds the visitor right away.
 */
export function useWaitlistCount() {
  const [count, setCount] = useState(WAITLIST_START);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      let server = 0;
      try {
        const res = await fetch("/api/public/waitlist-count", { cache: "no-store" });
        const j = await res.json();
        if (typeof j.count === "number") server = j.count;
      } catch {
        // Keep the last known number.
      }
      if (alive) setCount((prev) => Math.max(prev, server, readShown()));
    };
    load();
    const id = setInterval(load, 15000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  // Uneven climb — see nextJump / nextPauseMs.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const schedule = () => {
      t = setTimeout(() => {
        const jump = nextJump();
        setCount((c) => c + jump);
        schedule();
      }, nextPauseMs());
    };
    schedule();
    return () => clearTimeout(t);
  }, []);

  // Remember what was shown so a reload picks up from here.
  useEffect(() => {
    try {
      if (count > readShown()) localStorage.setItem(SHOWN_KEY, String(count));
    } catch {
      // Storage unavailable — fine, the count just restarts from the server.
    }
  }, [count]);

  const bump = useCallback(() => setCount((c) => c + 1), []);
  return { count, bump };
}

export function WaitlistPanel({ count }: { count: number }) {
  return (
    <section
      aria-label="Waitlist and drop details"
      className="w-full max-w-sm font-sans text-black flex flex-col items-center gap-2.5 text-center"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <p className="flex items-center gap-2 text-[9px] sm:text-[10px] uppercase tracking-[0.18em]" aria-live="polite">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          <span
            key={count}
            className="font-extrabold tabular-nums animate-in fade-in slide-in-from-bottom-1 duration-500"
          >
            {count.toLocaleString("en-US")}
          </span>
          <span className="text-neutral-600">on the waitlist</span>
        </p>
        <span aria-hidden className="text-neutral-300">·</span>
        <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em]">Stock limité</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
        <span className="whitespace-nowrap border border-neutral-400 px-2 py-1 text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.12em]">
          Limited capsule · FW 2027
        </span>
        <span className="whitespace-nowrap text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em]">+ 1 hr early access</span>
      </div>

      <p className="text-[8px] sm:text-[9px] uppercase tracking-[0.14em] text-neutral-600 tabular-nums">
        Drops {DROP_DAY} · {DROP_TIMES}
      </p>
    </section>
  );
}
