import { GuideLanguageProvider } from "@/components/explore/GuideLanguages";

export default function ExplorerLayout({ children }: { children: React.ReactNode }) {
  return <GuideLanguageProvider>{children}</GuideLanguageProvider>;
}
