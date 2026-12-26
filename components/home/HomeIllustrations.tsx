import type { ReactNode } from "react";

function Illustration({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-12 shrink-0 @min-[23rem]:w-16 @min-[66rem]:w-[4.75rem]"
    >
      {children}
    </svg>
  );
}

export function OpenBook() {
  return (
    <Illustration>
      <circle cx="36" cy="27" r="22" fill="currentColor" fillOpacity=".08" stroke="none" />
      <path d="M25 25a11 11 0 0 1 22 0" fill="currentColor" fillOpacity=".22" />
      <path d="M36 9V4m8 7 2-4m4 10 5-3m-27-3-2-4m-4 10-5-3" />
      <path d="M36 32c-7-6-15-9-26-8v24c11-1 19 2 26 7 7-5 15-8 26-7V24c-11-1-19 2-26 8Z" fill="currentColor" fillOpacity=".1" />
      <path d="M36 32v23M6 29H4v24c11-1 23 0 32 6 9-6 21-7 32-6V29h-2" />
      <path d="M16 31q9 0 14 4m-14 3q9 0 14 4m26-11q-9 0-14 4m14 3q-9 0-14 4" strokeOpacity=".6" strokeWidth="1.3" />
    </Illustration>
  );
}

export function HillsidePath() {
  return (
    <Illustration>
      <circle cx="49" cy="13" r="9" fill="currentColor" fillOpacity=".18" />
      <path d="M4 35 23 15l13 15 7-7 11 11 7-5 7 7" />
      <path d="M16 23l7-8 8 9-6-1-2 2-3-3Z" fill="currentColor" fillOpacity=".7" strokeWidth="1" />
      <path d="M4 43q18-10 34-4 15-6 30 1v11H4Z" fill="currentColor" fillOpacity=".12" stroke="none" />
      <path d="M4 43q18-10 34-4 15-6 30 1m-56 7q6-3 14-3m25 0q8 0 14 4" />
      <path d="M38 39c20 7-17 7 10 19H22c-4-10 28-13 16-19Z" fill="currentColor" fillOpacity=".29" />
      <path d="M3 19q3 0 5 3 2-4 6-5M9 10q4 0 6 3 2-4 6-4" strokeWidth="1.3" />
    </Illustration>
  );
}

export function Conversation() {
  return (
    <Illustration>
      <path d="M27 44c3 7 11 11 19 11 2 0 5 0 7-1l11 5-3-10a15 15 0 0 0 5-11c0-6-4-11-10-14" fill="currentColor" fillOpacity=".1" />
      <path d="M29 7C15 7 5 15 5 26c0 5 2 10 7 13L9 50l12-6q4 1 8 1c14 0 24-8 24-19S43 7 29 7Z" fill="currentColor" fillOpacity=".09" />
      <path d="M29 36S18 30 18 23c0-6 7-9 11-3 4-6 11-3 11 3 0 7-11 13-11 13Z" fill="currentColor" fillOpacity=".3" />
      <path d="M61 6v10m-5-5h10M51 4v4m-2-2h4" strokeWidth="1.4" />
    </Illustration>
  );
}

export function OliveBranch() {
  return (
    <svg aria-hidden="true" viewBox="0 0 130 200" fill="currentColor" className="pointer-events-none absolute -right-4 -bottom-5 w-28 text-[#61642e] opacity-[.13] @min-[31rem]:w-36">
      <path d="M111 199Q116 117 57 42M102 142Q90 117 50 103M99 130Q89 91 103 58" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M64 52Q37 34 36 7q27 9 28 45Zm15 24Q51 49 19 58q22 23 60 18ZM61 106Q49 87 11 88q22 25 50 18Zm17 12q-19-20-18-35 22 6 18 35Zm16-12q-13-34-1-54 9 19 1 54Zm5-31q0-30 20-49 2 29-20 49Zm-2 40q9-36 33-41-6 26-33 41Zm9 47q-17-33-60-34 20 29 60 34Zm2 14q-35-16-59-5 30 19 59 5Zm-5-44q30-30 26-27 4 25-26 27Z" />
    </svg>
  );
}
