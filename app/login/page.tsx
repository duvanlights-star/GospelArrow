import type { Metadata, Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { safeLoginDestination } from "@/lib/auth/destination";
import { GoogleSignIn } from "./GoogleSignIn";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to GospelArrow to share your work, tell your story or join Fellowship Chat.",
  robots: { index: false },
};

type LoginQuery = { next?: string | string[]; error?: string | string[] };
type LoginIntent = { title: string; description: string; back?: { href: Route; label: string } };

function loginIntent(next: string): LoginIntent {
  const [path, query] = next.split("#")[0].split("?");
  if (/^\/(talents|testimonies)\/[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(path)) return {
    title: "Sign in to encourage someone",
    description: "Return to the post after signing in. You can decide then whether to leave a public comment or a reaction.",
    back: { href: next as Route, label: "Back to the post" },
  };
  switch (path) {
    case "/submit": {
      const type = new URLSearchParams(query).get("type");
      if (type === "testimony") return {
        title: "Sign in to share your testimony",
        description: "After signing in, you can write your story and choose what you feel comfortable sharing publicly.",
        back: { href: "/testimonies", label: "Back to testimonies" },
      };
      return {
        title: type === "talent" ? "Sign in to share your gift" : "Sign in to share a gift or testimony",
        description: "After signing in, you can tell the community about your work or share a story of faith.",
        back: { href: "/talents", label: "Back to the talent showcase" },
      };
    }
    case "/journal":
      return {
        title: "Sign in to your prayer journal",
        description: "Save prayers in your account and return to them on another device. Temporary prayers disappear when you leave the journal.",
        back: { href: "/journal", label: "Back to prayer journal" },
      };
    case "/community/studies":
      return {
        title: "Sign in to visit a Bible study group",
        description: "Return to this session and decide whether to join the group discussion.",
        back: { href: next as Route, label: "Back to Bible study" },
      };
    case "/learn/week":
      return {
        title: "Sign in to keep your weekly progress",
        description: "Save a guide and pick it up on another device. Guest progress stays in this browser and remains separate.",
        back: { href: next as Route, label: "Back to the weekly guide" },
      };
    case "/learn/achievements":
    case "/learn":
      return {
        title: "Sign in to your reading library",
        description: "Save readings and continue on another device. Guest choices stay in this browser and remain separate from your account.",
        back: { href: next as Route, label: "Back to Learn" },
      };
    case "/community/groups":
      return {
        title: "Sign in to visit a prayer group",
        description: "Return to the group after signing in. You can decide then whether to join its conversation.",
        back: { href: next as Route, label: "Back to prayer groups" },
      };
    case "/community":
      return {
        title: "Sign in to join Fellowship Chat",
        description: "Return to the community to join a conversation, share a prayer request or encourage someone.",
        back: { href: next as Route, label: "Back to Community" },
      };
    case "/my-submissions":
      return { title: "Sign in to view your submissions", description: "Check the status of your posts and read feedback from the moderation team." };
    case "/profile":
      return { title: "Sign in to manage your profile", description: "Update your details and choose what other members can see." };
    case "/admin":
    case "/admin/settings":
      return { title: "Sign in to the admin dashboard", description: "Use the Google account linked to your GospelArrow staff access." };
    default:
      return { title: "Sign in to GospelArrow", description: "Join Fellowship Chat, share a gift or testimony, and encourage other members." };
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<LoginQuery> }) {
  const { next, error } = await searchParams;
  const destination = safeLoginDestination(typeof next === "string" ? next : null);
  const intent = loginIntent(destination);
  const back = intent.back ?? { href: "/", label: "Back to GospelArrow" };

  return (
    <main className="flex min-h-dvh items-center justify-center p-4 sm:p-6">
      <section className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[var(--bg-secondary)] shadow-[0_30px_90px_rgba(0,0,0,0.35)] md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden min-h-[32rem] md:block">
          <Image src="/valley-at-dawn.webp" alt="" fill sizes="(max-width: 767px) 1px, 405px" className="object-cover object-[82%_center]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101d12] via-[#131c14]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8">
            <p className="text-xs font-bold tracking-[0.18em] text-[var(--accent-hover)] uppercase">A community of faith</p>
            <p className="ga-display mt-3 text-4xl leading-tight text-white">Discover gifts. Share faith. <em className="block text-[#ffdb81]">Grow together.</em></p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-center px-5 py-5 sm:px-10 sm:py-7">
          <Link href={back.href} replace className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-[var(--text-secondary)] hover:text-white">
            <span aria-hidden="true">←</span> {back.label}
          </Link>
          <div className="mt-5 flex items-center gap-3">
            <BrandIcon className="h-11 w-11 rounded-xl" />
            <p className="text-xl font-extrabold tracking-tight">Gospel<span className="text-[var(--accent)]">Arrow</span></p>
          </div>
          <h1 className="ga-display mt-5 text-3xl leading-tight text-[var(--cream)] sm:text-4xl">{intent.title}</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">{intent.description}</p>
          <GoogleSignIn key={destination} destination={destination} failed={error === "auth"} />
          <Link href="/discover" className="mt-2 inline-flex min-h-11 items-center justify-center text-sm font-semibold text-[var(--accent-hover)] hover:underline">
            Browse as a guest
          </Link>
          <nav aria-label="Help and policies" className="mt-5 flex flex-wrap justify-between gap-x-3 border-t border-white/10 pt-2 text-sm text-[var(--text-secondary)]">
            <Link href="/faq#sign-in" className="py-3 hover:text-white hover:underline">Sign-in help</Link>
            <Link href="/contact" className="py-3 hover:text-white hover:underline">Contact</Link>
            <Link href="/privacy" className="py-3 hover:text-white hover:underline">Privacy</Link>
            <Link href="/terms" className="py-3 hover:text-white hover:underline">Terms</Link>
          </nav>
        </div>
      </section>
    </main>
  );
}
