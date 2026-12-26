import type { OutreachAction } from "@/lib/community/outreach";

function Picture({ slug }: { slug: OutreachAction["slug"] }) {
  switch (slug) {
    case "listen":
      return (
        <>
          <path d="M22 30a18 18 0 1 1 33 10c-4 5-9 7-11 13-3 10-17 8-17-1" />
          <path d="M29 30a11 11 0 1 1 22 0c0 5-3 6-5 9m-17-9c8 2 10 8 6 13-3 4 2 6 4 4" />
          <path d="M14 23q6 9 0 18M8 18q-8 14 0 28" strokeOpacity=".7" />
        </>
      );
    case "lend-a-hand":
      return (
        <>
          <path d="M5 38h11v18H5zm11 3 10-5h12c7 0 7 9 0 9H28m10 0h8l14-9c6-4 10 3 5 7L48 56a8 8 0 0 1-5 2l-27-5" />
          <path d="M37 33C36 17 20 25 19 10q16 0 18 14m0 9c0-15 17-8 17-26Q38 9 37 24" fill="currentColor" fillOpacity=".2" />
        </>
      );
    case "make-room":
      return (
        <>
          <path d="M9 29h29v11c0 18-29 18-29 0zm29 3h4c9 0 8 13-4 13M4 54h40m5-4q12-1 12-14V23H34" />
          <path d="M61 27h3c8 0 6 12-3 12M15 22c5-5-5-9 1-14m8 14c6-7-6-9 1-17m17 12c4-5-4-7 0-11m9 11c5-5-4-7 0-11" />
          <path d="M15 36q0 9 6 11" strokeOpacity=".6" />
        </>
      );
    case "encourage":
      return (
        <>
          <path d="M12 9h48a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H36L20 59V47h-8a6 6 0 0 1-6-6V15a6 6 0 0 1 6-6Z" />
          <path d="M36 40S23 32 23 25a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 7-13 15-13 15Z" fill="currentColor" fillOpacity=".2" />
        </>
      );
    case "thank-a-creator":
      return (
        <>
          <path d="M29 49V16l29-8v32M29 25l29-8" />
          <g fill="currentColor" fillOpacity=".2" transform="rotate(-16 36 32)">
            <ellipse cx="16" cy="45" rx="9" ry="6" />
            <ellipse cx="46" cy="44" rx="9" ry="6" />
          </g>
          <path d="M14 14q0 7-7 7 7 0 7 7 0-7 7-7-7 0-7-7Zm49 35v9m-4.5-4.5h9" />
        </>
      );
    case "pray-together":
      return (
        <>
          <path d="M36 25q-13-3 0-20 13 17 0 20Z" fill="currentColor" fillOpacity=".3" />
          <path d="M36 22v8m-11 0h22v24H25zm0 6q4 4 7 0c5-5 4 8 9 6 3-1 1-6 6-6M15 54h42l-6 5H21z" />
          <path d="M13 18h8m-3-12 6 5m27 7h8M48 11l6-5" />
        </>
      );
  }
}

export function OutreachArt({ action }: { action: OutreachAction }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 72 64" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className={action.setting === "nearby" ? "text-[var(--accent-hover)]" : "text-[var(--teal)]"}>
      <circle cx="36" cy="32" r="30" fill="currentColor" fillOpacity=".07" stroke="none" />
      <Picture slug={action.slug} />
    </svg>
  );
}
