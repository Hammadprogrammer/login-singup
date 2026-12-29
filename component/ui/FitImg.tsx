"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Shows the WHOLE image inside its box — never cropped, never stretched.
 * The picture is scaled with `object-contain` (original aspect ratio, full
 * quality) and any empty space around it is filled with a soft blurred copy of
 * the same image, so the box always looks full.
 *
 * Fills its nearest positioned parent (absolute inset-0); give the parent a
 * size (e.g. `relative aspect-[3/4]`). Optional `fallback` is used if `src`
 * fails to load (e.g. a deleted Cloudinary asset).
 */
export default function FitImg({
  src,
  fallback,
  alt = "",
  className = "",
  imgClassName = "",
  loading = "lazy",
}: {
  src: string;
  fallback?: string;
  alt?: string;
  /** Extra classes for the wrapper (e.g. opacity / hover effects). */
  className?: string;
  /** Extra classes for the main image (e.g. an animation). */
  imgClassName?: string;
  loading?: "lazy" | "eager";
}) {
  const [current, setCurrent] = useState(src);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => setCurrent(src), [src]);

  // A server-rendered <img> can fail before hydration attaches onError.
  useEffect(() => {
    const img = ref.current;
    if (fallback && img && img.complete && img.naturalWidth === 0 && current !== fallback) setCurrent(fallback);
  }, [current, fallback]);

  const onError = () => {
    if (fallback && current !== fallback) setCurrent(fallback);
  };

  return (
    <span className={`absolute inset-0 block overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={current}
        alt=""
        aria-hidden
        loading={loading}
        decoding="async"
        className="fit-img-backdrop absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        src={current}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={onError}
        className={`relative h-full w-full object-contain ${imgClassName}`}
      />
    </span>
  );
}
