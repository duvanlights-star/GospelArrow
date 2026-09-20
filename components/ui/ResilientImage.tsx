"use client";

import { useState } from "react";

export function ResilientImage({ src, fallbackSrc, alt, className, loading = "lazy", fetchPriority = "auto" }: { src: string; fallbackSrc?: string; alt: string; className?: string; loading?: "eager" | "lazy"; fetchPriority?: "high" | "low" | "auto" }) {
  const [currentSrc, setCurrentSrc] = useState(src);
  if (!currentSrc) return null;
  return <img src={currentSrc} alt={alt} className={className} loading={loading} fetchPriority={fetchPriority} decoding="async" onError={() => setCurrentSrc((value) => value === fallbackSrc || !fallbackSrc ? "" : fallbackSrc)} />;
}
