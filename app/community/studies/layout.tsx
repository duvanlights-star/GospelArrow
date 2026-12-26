import type { ReactNode } from "react";
import { ReadingProvider } from "@/components/learn/ReadingProvider";

export default function StudyLayout({ children }: { children: ReactNode }) {
  return <ReadingProvider>{children}</ReadingProvider>;
}
