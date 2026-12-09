"use client";

// Shown in place of shop pages (/collections, /product/*, /checkout)
// while SITE_CLOSED is on. Visitors get the VIP SMS + email capture
// instead of products; anyone who has entered the homepage password
// (the team) sees the real page.

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { VipSignupForm } from "@/components/vip-signup-form";
import { useCountdown } from "@/lib/countdown";
import { hasAccess } from "@/lib/site-access";

function ClosedView() {
  const { timeLeft, isComplete } = useCountdown();

  return (
    <div className="px-4 sm:px-10 pb-40">
      {/* Mobile spacer to clear fixed header */}
      <div className="h-8 lg:h-0" />
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-10">
        <div className="space-y-5">
          <p className="text-[7px] leading-[2.4] text-neutral-500 uppercase tracking-[0.6em] font-light">
            Collections Automne-Hiver<br />(pour Hommes + Femme)
          </p>
          <h1 className="text-[14px] uppercase font-bold tracking-[0.4em]">Coming Soon</h1>
          <p className="opacity-50 text-[11px] tracking-[0.2em] uppercase max-w-md leading-relaxed mx-auto">
            The shop is closed as we prepare the new collection. Join VIP for early access.
          </p>
        </div>

        {!isComplete && (
          <div className="flex items-center justify-around gap-3 border border-neutral-300 px-4 py-3">
            {[
              { val: timeLeft.days, label: "Days" },
              { val: timeLeft.hours, label: "Hrs" },
              { val: timeLeft.minutes, label: "Min" },
              { val: timeLeft.seconds, label: "Sec" },
            ].map((unit, i, arr) => (
              <div key={unit.label} className="flex items-center gap-2 sm:gap-3">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-base sm:text-lg font-light tracking-[0.1em]">{unit.val}</span>
                  <span className="text-[7px] text-neutral-400 uppercase tracking-[0.3em]">{unit.label}</span>
                </div>
                {i < arr.length - 1 && <span className="text-neutral-300 font-thin mb-3">:</span>}
              </div>
            ))}
          </div>
        )}

        <div className="w-full max-w-sm text-left">
          <VipSignupForm />
        </div>

        <Link
          href="/"
          className="text-[9px] text-neutral-400 uppercase tracking-[0.35em] hover:text-black transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export function SiteClosedGate({ children }: { children: React.ReactNode }) {
  // Server snapshot is "closed" so the real page never flashes for
  // visitors; the browser snapshot reads the password flag.
  const granted = useSyncExternalStore(
    () => () => {},
    hasAccess,
    () => false
  );
  return granted ? <>{children}</> : <ClosedView />;
}

/** Closed page on its own (no bypass) — for /collections, which has no open version. */
export function SiteClosedPage() {
  return <ClosedView />;
}
