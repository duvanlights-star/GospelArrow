import { references } from "@/lib/memory/selection";
import { ReviewSummary } from "./Reviews";

// Keep Scripture on the server. Both views validate the same reference list.
export function DueReviews() {
  return <ReviewSummary references={references} />;
}
