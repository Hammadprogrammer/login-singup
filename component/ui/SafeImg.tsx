"use client";

import { useEffect, useRef, useState } from "react";

/**
 * <img> that swaps to a bundled local image if the remote one fails to load
 * (e.g. a Cloudinary asset that was deleted). Keeps the storefront from
 * rendering blank tiles.
 */
export default function SafeImg({ src, fallback, alt = "", ...rest }: React.ImgHTMLAttributes<HTMLImageElement> & { src: string; fallback: string }) {
  const [current, setCurrent] = useState(src);
  const ref = useRef<HTMLImageElement>(null);

  // A server-rendered <img> can fail before React hydrates and attaches
  // onError, so check once after mount as well.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0 && current !== fallback) setCurrent(fallback);
  }, [current, fallback]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...rest} ref={ref} src={current} alt={alt} onError={() => current !== fallback && setCurrent(fallback)} />
  );
}
