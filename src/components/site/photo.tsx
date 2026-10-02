"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Photo with a quiet fallback. The images are still served from the current
 * site, so if one ever fails to load the layout shows a tinted panel instead
 * of a broken-image icon.
 */
export function Photo({
  src,
  alt,
  className,
  eager,
  contain,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  contain?: boolean;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return contain ? null : (
      <div
        role="img"
        aria-label={alt}
        className={cn("bg-[radial-gradient(120%_120%_at_20%_0%,#27457c_0%,#14284b_45%,#0e1a2b_100%)]", className)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn(contain ? "object-contain" : "object-cover", className)}
    />
  );
}
