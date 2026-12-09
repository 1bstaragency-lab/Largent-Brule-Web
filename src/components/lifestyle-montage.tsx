"use client";

// Lifestyle montage: flips through the photos one after another with a
// hard cut (no zoom, no slide), like flipping through prints.

import { useEffect, useState } from "react";
import Image from "next/image";

const HOLD_MS = 1400;

type Props = {
  images: string[];
  className?: string;
  sizes?: string;
};

export function LifestyleMontage({ images, className = "", sizes }: Props) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    // Respect reduced-motion: slow way down instead of rapid cuts.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % images.length),
      reduce ? HOLD_MS * 3 : HOLD_MS
    );
    return () => window.clearInterval(id);
  }, [images.length]);

  if (images.length === 0) return null;

  return (
    <div className={`relative overflow-hidden shrink-0 bg-[#e9e5dd] ${className}`}>
      {images.map((src, i) => {
        const active = i === index;
        return (
          <div
            key={src}
            className="absolute inset-0"
            style={{ visibility: active ? "visible" : "hidden" }}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={i === 0}
              loading={i === 0 ? undefined : "eager"}
              sizes={sizes}
              className="object-cover object-center"
            />
          </div>
        );
      })}
    </div>
  );
}
