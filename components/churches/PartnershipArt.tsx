function Chapel({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke="#273d32" strokeWidth="2" strokeLinejoin="round">
      <path d="M-40 0v-32l29-21 25 21V0Z" fill="#d9a85e" />
      <path d="M-45-32l22-22h26l18 22Z" fill="#b46f44" />
      <path d="M-34-22v12m10-12v12m10-12v12" strokeWidth="4" />
      <path d="M-4 0v-43H7v-14h24v14h11V0Z" fill="#f3deaa" />
      <path d="M-10-30 19-52l29 22-4 5-25-19-25 19ZM3-56l16-23 16 23Z" fill="#9d593c" />
      <path d="M19-88v12m-5-8h10M6-20v9m26-9v9" strokeWidth="3" />
      <path d="M13 0v-16a6 6 0 0 1 12 0V0Z" fill="#334739" />
      <circle cx="19" cy="-31" r="4" fill="#dba354" />
    </g>
  );
}

export function PartnershipArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 408 192" fill="none" strokeLinecap="round" className="w-full">
      <circle cx="203" cy="71" r="62" fill="#f5d47a" opacity=".06" />
      <circle cx="203" cy="71" r="43" fill="#f5d47a" opacity=".09" />
      <circle cx="203" cy="71" r="29" fill="#f2d578" />
      <path d="M14 126 78 79l25 16 33-24 54 28 54-39 45 26 41-15 58 51Z" fill="#53664b" />
      <path d="m210 85 34-25 31 18-21-3-7 4-9-5Z" fill="#ded695" />
      <path d="M16 127q95-70 189-11 94-53 187-1v22H16Z" fill="#406650" />
      <path d="M18 127Q126 94 201 138q103-43 189-17l-26 27H49Z" fill="#739472" />
      <g stroke="#aed5aa" strokeWidth="1.5">
        <path d="M134 39q6-1 10 5 3-6 10-7m1 18q5 0 8 4 2-4 8-5m93-19q7-1 11 4 3-6 10-7" />
      </g>
      <Chapel x={83} y={128} />
      <Chapel x={322} y={116} flip />
      <path d="M7 139q91-31 194 5 100-53 201-20l-39 35-147 15-146-12Z" fill="#294b39" />
      <path d="M24 147q82-27 192 11 95 17 170-9-96 47-225 23-63-4-137-25Z" fill="#386653" />
      <path d="M102 129q63-4 73 21l-9-1q-12-19-64-18Zm202-12q-19-11-67 13l9 1q36-20 58-12Z" fill="#e1c47b" />
      <path d="M144 156q42-29 102-29m-82 31q42-21 101-26-58-15-121 17Z" fill="#e9cb7b" />
      <path d="M156 144q39-29 103-21m-103 29v-8m19 0v-10m23 2v-10m26 6v-10m27 10v-9" stroke="#ddba6c" strokeWidth="2" />
      <path d="M50 110l-10-14 3-11 7-22 8 25 2 11Zm317 4-11-13 4-17 7-21 9 25 1 13Z" fill="#21483a" />
      <path d="M50 101v25m317-20v15m-187 58 47 1m11-8h39m-70-6h20" stroke="#9eb791" strokeWidth="2" />
    </svg>
  );
}
