"use client";

import { useSyncExternalStore } from "react";
import { selectedNumber } from "@/lib/courses/language";

function subscribe(change: () => void) {
  window.addEventListener("hashchange", change);
  window.addEventListener("popstate", change);
  window.addEventListener("course-verse", change);
  return () => {
    window.removeEventListener("hashchange", change);
    window.removeEventListener("popstate", change);
    window.removeEventListener("course-verse", change);
  };
}

export function useCourseVerse(numbers: readonly string[]) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  return selectedNumber(hash, numbers);
}

export function chooseVerse(number: string) {
  const hash = number ? "#verse-" + number : "";
  window.history.replaceState(null, "", window.location.pathname + window.location.search + hash);
  window.dispatchEvent(new Event("course-verse"));
}
