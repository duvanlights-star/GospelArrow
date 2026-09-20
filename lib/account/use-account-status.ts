"use client";

import { useEffect, useState } from "react";
import { effectiveAccountStatus } from "./status";

export function useAccountStatus(status: string | null | undefined, suspendedUntil: string | null | undefined) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function update() {
      const time = Date.now();
      setNow(time);
      const end = suspendedUntil ? Date.parse(suspendedUntil) : NaN;
      if (status === "suspended" && Number.isFinite(end) && end > time) {
        timer = setTimeout(update, Math.min(end - time + 10, 60_000));
      }
    }
    update();
    return () => clearTimeout(timer);
  }, [status, suspendedUntil]);
  return effectiveAccountStatus(status, suspendedUntil, now);
}
