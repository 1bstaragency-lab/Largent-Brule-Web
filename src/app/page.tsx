"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { HomepageLive } from "@/components/homepage-live";
import { useCountdown } from "@/lib/countdown";
import { SITE_CLOSED } from "@/lib/site-status";
import { VipSignupForm } from "@/components/vip-signup-form";
import { grantAccess, hasAccess } from "@/lib/site-access";

// TEMP (local design work only): skips the countdown/VIP gate entirely
// and renders the real post-launch homepage instead. MUST be false
// before deploying — production should still show the countdown.
const SHOW_LIVE_HOMEPAGE = false;

// ← change this to whatever password you want
const SITE_PASSWORD = "SS26";

const NAV_LINKS = [
  { label: "Lookbook", href: "/lookbook" },
  { label: "Our Story", href: "/our-story" },
  { label: "FAQ", href: "/faq" },
  { label: "Sign In", href: "/auth" },
];

export default function Home() {
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);

  const handleLogoTap = () => {
    const next = logoTaps + 1;
    setLogoTaps(next);
    if (next >= 5) {
      setShowPassword(true);
      setLogoTaps(0);
    }
  };
  const [carouselVideoUrl, setCarouselVideoUrl] = useState<string | null>(null);

  const { timeLeft, isComplete } = useCountdown();

  // Once someone has entered the password, keep them past the gate on
  // future visits/reloads without re-prompting.
  useEffect(() => {
    if (hasAccess()) setAccessGranted(true);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Pull the homepage carousel video URL (set by /admin/homepage). If
  // none is configured the slot collapses silently.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/homepage-video")
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled) setCarouselVideoUrl((j.url as string) || null);
      })
      .catch(() => {/* leave null — homepage just won't show a video */});
    return () => { cancelled = true; };
  }, []);

  const handleEnter = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().toUpperCase() === SITE_PASSWORD) {
      grantAccess();
      setAccessGranted(true);
    } else {
      setPasswordError(true);
      setPassword("");
    }
  };

  // Real site unlocks here — via the correct password, or automatically
  // once the countdown reaches zero (unless the site is switched to
  // closed in src/lib/site-status.ts, which keeps the VIP gate up).
  if (SHOW_LIVE_HOMEPAGE || accessGranted || (isComplete && !SITE_CLOSED)) {
    return <HomepageLive />;
  }

  return (
    <div className="fixed inset-0 z-[110] bg-[#f5f3ef] flex flex-col items-center justify-center px-6 py-6 sm:py-10 font-sans overflow-y-auto">

      {/* Nav dropdown — top right */}
      <div className="fixed top-5 right-5 z-50" ref={dropdownRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-1 text-[10px] uppercase tracking-[0.3em] text-neutral-500 hover:text-black transition-colors"
        >
          Menu <ChevronDown size={11} className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} />
        </button>
        {menuOpen && (
          <div className="absolute right-0 mt-2 w-40 bg-white border border-neutral-200 shadow-sm py-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-neutral-600 hover:text-black hover:bg-neutral-50 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Logo — tap 5× to reveal admin password field */}
      <div
        className="relative w-56 h-16 sm:w-72 sm:h-24 mb-2 sm:mb-4 cursor-default select-none max-sm:shrink-0"
        onClick={handleLogoTap}
      >
        <Image
          src="/logo_script_final.png"
          alt="L'Argent Brûlé"
          fill
          sizes="288px"
          className="object-contain"
          priority
        />
      </div>

      {/* Media slot between the logo and the heading. The rotating product
          carousel was removed (new imagery coming); only a video set in
          /admin/homepage renders here, otherwise the slot stays empty. */}
      {carouselVideoUrl ? (
        <video
          src={carouselVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          className="w-full max-w-md aspect-[4/5] object-cover mb-8"
          style={{ backgroundColor: '#f5f3ef' }}
        />
      ) : (
        <div className="h-4 sm:h-6" />
      )}

      {/* Heading + countdown. Once LAUNCH_DATE passes the component above
          this early-returns into the real homepage, so this only ever
          renders pre-launch. */}
      <div className="text-center mb-6 sm:mb-10 space-y-3 sm:space-y-4">
        <p className="text-[6px] sm:text-[7px] leading-[2.4] text-neutral-500 uppercase tracking-[0.5em] sm:tracking-[0.6em] font-light">
          Collections Automne-Hiver<br />(pour Hommes + Femme)
        </p>
        <h1 className="text-[11px] sm:text-[13px] font-medium uppercase tracking-[0.4em] sm:tracking-[0.5em] text-black">
          VIP Early Access
        </h1>
      </div>
      {/* Countdown only while there's time left — a closed site past the
          launch date shouldn't show a row of zeros. */}
      {!isComplete && <div className="w-full max-w-sm border border-neutral-300 px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-around mb-6 sm:mb-10">
        {[
          { val: timeLeft.days, label: "Days" },
          { val: timeLeft.hours, label: "Hrs" },
          { val: timeLeft.minutes, label: "Min" },
          { val: timeLeft.seconds, label: "Sec" },
        ].map((unit, i, arr) => (
          <div key={unit.label} className="flex items-center gap-2 sm:gap-3 md:gap-6">
            <div className="flex flex-col items-center gap-1 sm:gap-2">
              <span className="text-xl sm:text-3xl font-light tracking-[0.1em]">{unit.val}</span>
              <span className="text-[7px] text-neutral-400 uppercase tracking-[0.3em] sm:tracking-[0.4em]">{unit.label}</span>
            </div>
            {i < arr.length - 1 && <span className="text-neutral-300 font-thin mb-3 sm:mb-4">:</span>}
          </div>
        ))}
      </div>}

      {/* Password — hidden behind the 5-tap-logo secret. */}
      {showPassword && <form onSubmit={handleEnter} className="w-full max-w-sm mb-3">
        <div className="flex gap-2">
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setPasswordError(false); }}
            placeholder="PASSWORD"
            className={`flex-1 border rounded-sm px-4 py-3 text-[11px] tracking-[0.3em] uppercase bg-white outline-none placeholder:text-neutral-400 ${
              passwordError ? "border-red-400 text-red-400" : "border-neutral-300 focus:border-neutral-500"
            }`}
          />
          <button
            type="submit"
            className="bg-[#3a4a6b] hover:bg-[#2e3c58] text-white text-[10px] font-bold tracking-[0.3em] uppercase px-5 rounded-sm transition-colors"
          >
            ENTER
          </button>
        </div>
        {passwordError && (
          <p className="text-[9px] text-red-400 tracking-[0.15em] uppercase mt-2 text-center">
            Incorrect password
          </p>
        )}
      </form>}

      <VipSignupForm />

      {/* Sneak-peek escape hatch — collections/checkout stay locked. */}
      <Link
        href="/preview"
        className="mt-6 sm:mt-8 text-[9px] text-neutral-400 uppercase tracking-[0.35em] hover:text-black transition-colors"
      >
        Browse Anyway
      </Link>

    </div>
  );
}
