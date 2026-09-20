import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { LearnSections } from "@/components/learn/LearnSections";

export const metadata: Metadata = { title: "Learn", description: "Explore the Good News, life in the Spirit, Biblical Figures, and Kingdom Messengers through Scripture and history." };

export default function LearnPage() { return <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: "Build a stronger foundation, learn from Scripture, and discover how you can serve in God’s Kingdom." }}><LearnSections /></AppShell>; }
