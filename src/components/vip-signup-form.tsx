"use client";

// VIP SMS + email capture. Two-step flow:
//   phone   → entering phone     phoneLoading → posting phone
//   email   → entering email     emailLoading → posting email
//   success → final "on the list" message after either email submit or skip
//
// Phones land in the `early_access` table (same list the admin
// subscribers / campaigns tools read); the email is attached to that row
// via /api/vip/attach-email.

import { useState } from "react";
import { supabase } from "@/lib/supabase";

function formatPhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function VipSignupForm({
  onPhoneSubmitted,
  onSuccess,
}: {
  /** Called once the phone number is accepted, e.g. so the page can fade its intro copy. */
  onPhoneSubmitted?: () => void;
  /** Called when the final success card appears (email saved or skipped). */
  onSuccess?: () => void;
} = {}) {
  const [countryCode, setCountryCode] = useState("+1");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [step, setStep] = useState<
    "phone" | "phoneLoading" | "email" | "emailLoading" | "success"
  >("phone");
  const [submittedDigits, setSubmittedDigits] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  const countries = [
    { code: "+1", flag: "🇺🇸", name: "USA/Canada" },
    { code: "+33", flag: "🇫🇷", name: "France" },
    { code: "+44", flag: "🇬🇧", name: "UK" },
    { code: "+49", flag: "🇩🇪", name: "Germany" },
    { code: "+39", flag: "🇮🇹", name: "Italy" },
    { code: "+34", flag: "🇪🇸", name: "Spain" },
    { code: "+31", flag: "🇳🇱", name: "Netherlands" },
    { code: "+41", flag: "🇨🇭", name: "Switzerland" },
    { code: "+43", flag: "🇦🇹", name: "Austria" },
    { code: "+32", flag: "🇧🇪", name: "Belgium" },
    { code: "+46", flag: "🇸🇪", name: "Sweden" },
    { code: "+47", flag: "🇳🇴", name: "Norway" },
    { code: "+45", flag: "🇩🇰", name: "Denmark" },
    { code: "+358", flag: "🇫🇮", name: "Finland" },
    { code: "+48", flag: "🇵🇱", name: "Poland" },
    { code: "+61", flag: "🇦🇺", name: "Australia" },
    { code: "+81", flag: "🇯🇵", name: "Japan" },
    { code: "+86", flag: "🇨🇳", name: "China" },
    { code: "+91", flag: "🇮🇳", name: "India" },
    { code: "+55", flag: "🇧🇷", name: "Brazil" },
  ];

  // Whenever a phone number is captured (from signup form), link it to the
  // browser's cart session so abandoned-cart recovery can text this person.
  const capturePhone = async (digits: string) => {
    try {
      await fetch("/api/cart/capture-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: digits }),
      });
    } catch {
      // Non-blocking — VIP signup still succeeds.
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhone(e.target.value));
    if (phoneError) setPhoneError("");
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7) {
      setPhoneError("Enter a valid phone number (at least 7 digits).");
      return;
    }
    const fullPhoneNumber = countryCode + digits;
    setStep("phoneLoading");
    try {
      const { error } = await supabase
        .from("early_access")
        .insert([{ phone_number: fullPhoneNumber }]);
      if (error && error.code !== "23505") {
        setPhoneError(error.message);
        setStep("phone");
      } else {
        // Link phone to the browser's cart session in the background.
        capturePhone(fullPhoneNumber);
        setSubmittedDigits(fullPhoneNumber);
        setStep("email");
        onPhoneSubmitted?.();
      }
    } catch {
      setPhoneError("Something went wrong. Try again.");
      setStep("phone");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError("Enter a valid email.");
      return;
    }
    setStep("emailLoading");
    try {
      const res = await fetch("/api/vip/attach-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: submittedDigits, email: cleaned }),
      });
      const j = await res.json();
      if (!j.ok) {
        setEmailError(j.error === "invalid_email" ? "Enter a valid email." : "Could not save email — try again.");
        setStep("email");
        return;
      }
      setStep("success");
      onSuccess?.();
    } catch {
      setEmailError("Network error — try again.");
      setStep("email");
    }
  };

  const handleEmailSkip = () => {
    setStep("success");
    onSuccess?.();
  };

  return (
    <>
      {/* Step 1 — Phone signup */}
      {(step === "phone" || step === "phoneLoading") && (
        <form onSubmit={handleSignup} className="w-full max-w-sm flex flex-col gap-2 sm:gap-3">
          <div className="relative">
            <div className={`flex items-center border rounded-sm bg-white px-3 sm:px-4 py-2.5 sm:py-3 gap-2 ${
              phoneError ? "border-red-400" : "border-neutral-300 focus-within:border-neutral-500"
            }`}>
              <button
                type="button"
                onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                className="flex items-center gap-1.5 px-2 py-1 hover:bg-neutral-50 rounded transition-colors"
              >
                <span className="text-base sm:text-lg">{countries.find(c => c.code === countryCode)?.flag}</span>
                <span className="text-[10px] sm:text-[11px] text-neutral-600 font-medium">{countryCode}</span>
              </button>
              <div className="w-px h-4 bg-neutral-200" />
              <input
                type="tel"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="PHONE NUMBER"
                aria-label="Phone number"
                autoComplete="tel-national"
                className="flex-1 text-[12px] sm:text-[13px] font-light text-black bg-transparent outline-none placeholder:text-neutral-400"
              />
            </div>
            {showCountryDropdown && (
              <div className="absolute top-full left-0 w-full mt-1 bg-white border border-neutral-300 rounded-sm shadow-lg z-10 max-h-48 overflow-y-auto">
                {countries.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setCountryCode(c.code);
                      setShowCountryDropdown(false);
                    }}
                    className={`w-full text-left px-3 sm:px-4 py-2 text-[11px] sm:text-[12px] flex items-center gap-2 hover:bg-neutral-50 transition-colors ${
                      countryCode === c.code ? "bg-neutral-100" : ""
                    }`}
                  >
                    <span className="text-base">{c.flag}</span>
                    <span className="font-medium">{c.code}</span>
                    <span className="text-neutral-500">{c.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {phoneError && (
            <p className="text-[9px] text-red-400 tracking-[0.1em] uppercase leading-relaxed">{phoneError}</p>
          )}

          <p className="text-[8px] text-neutral-300 leading-relaxed tracking-[0.03em]">
            By submitting you consent to marketing texts. Msg &amp; data rates may apply. Reply STOP to unsubscribe.
          </p>

          <button
            type="submit"
            disabled={step === "phoneLoading"}
            className="w-full py-3 sm:py-4 rounded-sm transition-colors bg-black hover:bg-[#111] text-white disabled:opacity-60"
          >
            {step === "phoneLoading"
              ? "..."
              : <span className="text-[10px] sm:text-[11px] tracking-[0.35em] sm:tracking-[0.4em] uppercase font-medium">Join VIP</span>}
          </button>
        </form>
      )}

      {/* Step 2 — Email capture */}
      {(step === "email" || step === "emailLoading") && (
        <form onSubmit={handleEmailSubmit} className="w-full max-w-sm flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
          {/* VIP confirmation — shown the moment the phone is accepted */}
          <div className="text-center mb-2 animate-in fade-in zoom-in-95 duration-700 [animation-fill-mode:both]">
            <p className="text-[8px] sm:text-[9px] text-neutral-400 uppercase tracking-[0.5em]">
              Accès privé confirmé
            </p>
            <p
              className="text-[38px] sm:text-[44px] leading-none text-black mt-2 animate-in fade-in slide-in-from-bottom-1 duration-1000 [animation-delay:150ms] [animation-fill-mode:both]"
              style={{ fontFamily: "var(--font-scriptina)" }}
            >
              Bienvenue
            </p>
            <div className="mx-auto my-3 h-px w-10 bg-[#b8a27a] animate-in fade-in zoom-in-50 duration-700 [animation-delay:300ms] [animation-fill-mode:both]" />
            <p className="text-[9px] sm:text-[10px] text-neutral-500 uppercase tracking-[0.35em] leading-relaxed animate-in fade-in duration-700 [animation-delay:500ms] [animation-fill-mode:both]">
              You&apos;re in. Your access is secured.
            </p>
          </div>

          {/* Optional email */}
          <p className="text-center text-[9px] sm:text-[10px] text-neutral-500 uppercase tracking-[0.25em] leading-relaxed animate-in fade-in duration-700 [animation-delay:800ms] [animation-fill-mode:both]">
            Optional: enter your email for exclusive discounts &amp; sample sales.
          </p>
          <div className={`flex items-center border rounded-sm bg-white px-4 py-3 ${
            emailError ? "border-red-400" : "border-neutral-300 focus-within:border-neutral-500"
          }`}>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(""); }}
              placeholder="Email Address"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="flex-1 text-[13px] font-light text-black bg-transparent outline-none placeholder:text-neutral-400"
            />
          </div>
          {emailError && (
            <p className="text-[9px] text-red-400 tracking-[0.1em] uppercase leading-relaxed">{emailError}</p>
          )}
          <button
            type="submit"
            disabled={step === "emailLoading"}
            className="w-full py-4 rounded-sm text-[13px] font-semibold tracking-[0.05em] transition-colors bg-black hover:bg-[#111] text-white disabled:opacity-60"
          >
            {step === "emailLoading"
              ? "..."
              : <span className="text-[11px] tracking-[0.4em] uppercase font-medium">Enter</span>}
          </button>
          <button
            type="button"
            onClick={handleEmailSkip}
            className="text-[9px] text-neutral-400 uppercase tracking-[0.3em] hover:text-black transition-colors py-1"
          >
            No thanks
          </button>
        </form>
      )}

      {/* Final success — VIP membership card */}
      {step === "success" && (
        <div className="w-full max-w-sm animate-in fade-in zoom-in-95 duration-700 [animation-fill-mode:both]">
          <div className="relative bg-[#0b0b0b] text-[#f4efe6] rounded-sm px-6 py-9 sm:py-10 text-center overflow-hidden">
            <div className="pointer-events-none absolute inset-2 border border-[#b8a27a]/30 rounded-[1px]" />
            <p
              className="relative text-[40px] sm:text-[46px] leading-none animate-in fade-in slide-in-from-bottom-1 duration-1000 [animation-delay:150ms] [animation-fill-mode:both]"
              style={{ fontFamily: "var(--font-scriptina)" }}
            >
              Bienvenue
            </p>
            <div className="relative mx-auto my-4 h-px w-10 bg-[#b8a27a]" />
            <p className="relative text-[10px] sm:text-[11px] uppercase tracking-[0.4em] font-medium animate-in fade-in duration-700 [animation-delay:400ms] [animation-fill-mode:both]">
              You&apos;re on the VIP list
            </p>
            <p className="relative mt-2 text-[9px] sm:text-[10px] uppercase tracking-[0.25em] text-[#f4efe6]/50 animate-in fade-in duration-700 [animation-delay:600ms] [animation-fill-mode:both]">
              First access to every drop
            </p>
          </div>
        </div>
      )}

    </>
  );
}
