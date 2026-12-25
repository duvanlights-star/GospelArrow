"use client";

import { useState } from "react";

export function ProfileAvatar({ src, name, size = "lg" }: { src?: string | null; name: string; size?: "sm" | "md" | "lg" }) {
  const [failed, setFailed] = useState(false);
  const sizeClass = size === "sm" ? "h-8 w-8 text-sm" : size === "md" ? "h-14 w-14 text-xl" : "h-24 w-24 text-4xl";
  return <div className={`${sizeClass} relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--accent-hover)] to-[#8b6914] font-black text-black`}>
    {src && !failed ? <img src={src} alt={`${name} profile picture`} loading={size === "sm" ? "lazy" : undefined} decoding="async" onError={() => setFailed(true)} className="h-full w-full object-cover" /> : name.charAt(0).toUpperCase()}
  </div>;
}
