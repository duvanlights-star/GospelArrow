"use client";

import { connectionFor } from "@/lib/study/connections";
import { useGuideLanguage } from "./StudyLanguage";
import { ConnectionPrompt } from "./StudyGuide";

// Fetch the full set of guides only if a reader selects another comparison.
export default function OtherGuide({ left, right }: { left: string; right: string }) {
  const [language] = useGuideLanguage();
  const guide = connectionFor(left, right, language);
  return guide && <ConnectionPrompt guide={guide} />;
}
