import { LanguagePair } from "@/components/discipleship/LanguagePair";

// Keep a comparison across sessions without storing it in a visitor's browser or public URL.
export default function StudyLayout({ children }: { children: React.ReactNode }) {
  return <LanguagePair>{children}</LanguagePair>;
}
