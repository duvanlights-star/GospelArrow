import type { ReactNode } from "react";
import { ReadingProvider } from "@/components/learn/ReadingProvider";

export default function OutreachLayout({ children }: { children: ReactNode }) {
  return <ReadingProvider>{children}</ReadingProvider>;
}
