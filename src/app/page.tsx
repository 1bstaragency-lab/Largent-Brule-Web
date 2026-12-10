"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { HomepageLive } from "@/components/homepage-live";
import { useCountdown } from "@/lib/countdown";
import { SITE_CLOSED } from "@/lib/site-status";
import { HomepageCarousel } from "@/components/homepage-carousel";
import { LifestyleMontage } from "@/components/lifestyle-montage";
import { VipSignupForm } from "@/components/vip-signup-form";
import { grantAccess, hasAccess } from "@/lib/site-access";

// TEMP (local design work only): skips the countdown/VIP gate entirely
// and renders the real post-launch homepage instead. MUST be false
// before deploying — production should still show the countdown.
const SHOW_LIVE_HOMEPAGE = false;

// ← change this to whatever password you want
const SITE_PASSWORD = "SS26";

// Lookbook photos shown in the carousel between the logo and the heading.
const GATE_CAROUSEL_IMAGES = [
  "/carousel/look-1.jpg",
  "/carousel/look-2.jpg",
  "/carousel/look-3.jpg",
  "/carousel/look-4.jpg",
  "/carousel/look-5.jpg",
  "/carousel/look-6.jpg",
  "/carousel/look-7.jpg",
  "/carousel/look-8.jpg",
];

// Real-people / lifestyle shots for the quick-cut montage beside the
// editorial carousel. Kept short on purpose so it never feels busy.
const GATE_LIFESTYLE_IMAGES = [
  "/lifestyle/life-1.jpg",
  "/lifestyle/life-2.jpg",
  "/lifestyle/life-3.jpg",
  "/lifestyle/life-4.jpg",
  "/lifestyle/life-5.jpg",
];

// Both showcase panels share one 9:16 frame size. Mobile: two side by side
// within the screen width and ~40% of the small viewport height. Desktop:
// capped so the gate still fits the countdown and signup below.
const SHOWCASE_FRAME =
  "aspect-[1200/2133] w-[min(42vw,calc(40svh*0.5626),12rem)] sm:w-[min(calc(46svh*0.5626),16rem)]";
const SHOWCASE_SIZES = "(max-width: 640px) 42vw, 256px";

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
  const [phoneJoined, setPhoneJoined] = useState(false);

  const handleLogoTap = () => {
    const next = logoTaps + 1;
    setLogoTaps(next);
    if (next >= 5) {
      setShowPassword(true);
      setLogoTaps(0);
    }
  };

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
    <div className="fixed inset-0 z-[110] bg-[#f5f3ef] flex flex-col items-center [justify-content:safe_center] px-6 py-6 sm:py-10 font-sans overflow-y-auto">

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
        className="relative w-80 h-24 sm:w-[26rem] sm:h-32 mb-2 sm:mb-4 cursor-default select-none shrink-0"
        onClick={handleLogoTap}
      >
        <Image
          src="/logo_script_final.png"
          alt="L'Argent Brûlé"
          fill
          sizes="(max-width: 640px) 320px, 416px"
          className="object-contain"
          priority
        />
      </div>

      {/* Release title + collection label — directly above the carousel. */}
      <h1 className="text-center text-lg sm:text-2xl font-extrabold uppercase tracking-[0.12em] leading-tight text-black mb-2 sm:mb-3 shrink-0">
        L&apos;Argent Brûlé — 12.22
      </h1>
      <p className="text-center text-[6px] sm:text-[7px] leading-[2.4] text-neutral-500 uppercase tracking-[0.5em] sm:tracking-[0.6em] font-light mb-3 sm:mb-4 shrink-0">
        Collections Automne-Hiver<br />(pour Hommes + Femme)
      </p>

      {/* Showcase — editorial carousel on the left, quick-cut lifestyle
          montage on the right. */}
      <div className="flex items-start justify-center gap-3 sm:gap-5 mb-5 sm:mb-7 shrink-0">
        <figure className="outline outline-1 outline-neutral-800/70">
          <HomepageCarousel images={GATE_CAROUSEL_IMAGES} variant="cover" frameClassName={SHOWCASE_FRAME} />
        </figure>
        <figure className="outline outline-1 outline-neutral-800/70">
          <LifestyleMontage images={GATE_LIFESTYLE_IMAGES} className={SHOWCASE_FRAME} sizes={SHOWCASE_SIZES} />
        </figure>
      </div>

      {/* Collection blurb + signup prompt — bold, minimalist, below the showcase. */}
      {/* Fades and collapses once the phone is submitted so the VIP
          welcome becomes the focus. */}
      <div
        aria-hidden={phoneJoined}
        className={`grid shrink-0 transition-[grid-template-rows,opacity] duration-700 ease-out ${
          phoneJoined ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
        }`}
      >
      <div className="overflow-hidden">
      <div className="text-center max-w-sm mb-6 sm:mb-8 space-y-3 font-sans">
        <p className="text-[9px] sm:text-[10px] leading-[1.8] text-black uppercase tracking-[0.18em] font-bold">
          New outerwear, shirts, pants &amp; more from our new collection.
        </p>
        <p className="text-[9px] sm:text-[10px] leading-[1.8] text-black uppercase tracking-[0.18em] font-bold">
          Sign up to receive official release details directly to your phone.
        </p>
        <p className="text-[9px] sm:text-[10px] leading-[1.8] text-black uppercase tracking-[0.18em] font-bold">
          Enter your phone number
        </p>
      </div>
      </div>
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

      <VipSignupForm onPhoneSubmitted={() => setPhoneJoined(true)} />


    </div>
  );
}
