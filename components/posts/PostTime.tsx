"use client";

import { useCallback, useSyncExternalStore } from "react";

const publishedDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});
const minute = 60_000;
const day = 24 * 60 * minute;

function elapsedLabel(timestamp: number, fallback: string) {
  const age = Date.now() - timestamp;
  if (age < minute) return "Just now";
  if (age < 60 * minute) return `${Math.floor(age / minute)}m ago`;
  if (age < day) return `${Math.floor(age / (60 * minute))}h ago`;
  if (age < 30 * day) return `${Math.floor(age / day)}d ago`;
  return fallback;
}

export function PostTime({ value, className }: { value: string; className?: string }) {
  const timestamp = Date.parse(value);
  const date = Number.isFinite(timestamp) ? publishedDate.format(timestamp) : "";
  const subscribe = useCallback((update: () => void) => {
    if (!Number.isFinite(timestamp) || Date.now() - timestamp >= 30 * day) return () => {};
    const timer = window.setInterval(update, minute);
    return () => window.clearInterval(timer);
  }, [timestamp]);

  // The server and initial browser render share the same date, even across
  // time zones. Only the hydrated page uses the reader's clock.
  const label = useSyncExternalStore(subscribe, () => elapsedLabel(timestamp, date), () => date);
  return date ? <time className={className} dateTime={value} title={date}>{label}</time> : null;
}
