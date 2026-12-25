import type { Route } from "next";
import { redirect } from "next/navigation";

export default function GospelArrowTalentPage() {
  // This destination is a static public asset rather than a generated app route.
  redirect("/talent/index.html" as Route);
}
