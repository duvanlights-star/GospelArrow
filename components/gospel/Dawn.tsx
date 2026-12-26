// An inline illustration keeps the first reading light on slower connections.
export function Dawn({ className }: { className: string }) {
  return <svg viewBox="0 0 360 236" fill="none" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="light"><stop stopColor="#ffc970" stopOpacity=".4"/><stop offset="1" stopColor="#ffc970" stopOpacity="0"/></radialGradient>
      <linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#fff1ae"/><stop offset="1" stopColor="#efb15b"/></linearGradient>
      <clipPath id="horizon"><path d="M53 155a127 127 0 0 1 254 0v21q-119 63-254-8Z"/></clipPath>
    </defs>
    <ellipse cx="180" cy="116" rx="151" ry="116" fill="url(#light)"/>
    <g stroke="#efd18a" strokeOpacity=".6">
      <path d="M53 155a127 127 0 0 1 254 0M63 155a117 117 0 0 1 234 0" />
      {Array.from({ length: 19 }, (_, i) => <path key={i} d={i % 3 ? "M180 48v30" : "M180 45v40"} transform={`rotate(${(i - 9) * 9} 180 155)`}/>)}
    </g>
    <g clipPath="url(#horizon)">
      <circle cx="180" cy="155" r="60" fill="url(#dawn)"/>
      <path d="M176 76h8v20h19v7h-19v57h-8v-57h-19v-7h19Z" fill="#37311d"/>
      <path d="m32 135 31-23 27 9 10-5 72 43 71-36 13 3 35-20 37 25v113H32Z" fill="#8d8a57"/>
      <path d="M27 114c64 24 98 72 193 35s72-16 121-32v122H27Z" fill="#496955"/>
      <path d="M40 195q145-121 289 0v35H40Z" fill="#214437"/>
    </g>
    <path d="M12 146c120-6 164 93 316 52M19 157c102 0 170 95 289 53M43 171c73 9 141 76 241 51" stroke="#90c6a9" strokeWidth="1.5" />
    <path d="M199 185q82-41 152-31M220 189q49-25 119-24M245 190q41-17 80-14" stroke="#e9c983" strokeWidth="1.5"/>
    <g fill="#f3d695">
      <path d="m58 49 2.5 9 8 2-8 2-2.5 9-2.5-9-8-2 8-2ZM302 22l2 8 7 2-7 2-2 8-2-8-7-2 7-2Z"/>
      <circle cx="83" cy="30" r="2"/><circle cx="322" cy="85" r="2"/><circle cx="36" cy="106" r="2"/><circle cx="280" cy="46" r="2"/>
    </g>
  </svg>;
}
