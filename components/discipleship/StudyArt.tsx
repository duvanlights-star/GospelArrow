export function StudyArt({ className }: { className: string }) {
  return <svg viewBox="0 0 360 245" fill="none" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="book-sun"><stop stopColor="#fbe8a1" stopOpacity=".33"/><stop offset="1" stopColor="#fbe8a1" stopOpacity="0"/></radialGradient>
      <linearGradient id="parchment" x2=".6" y2="1"><stop stopColor="#fff6d8"/><stop offset="1" stopColor="#e9b65b"/></linearGradient>
    </defs>
    <ellipse cx="180" cy="118" rx="157" ry="117" fill="url(#book-sun)"/>
    <g stroke="#ecc76f" strokeWidth="1.6" opacity=".8">
      <circle cx="180" cy="133" r="102"/>
      <ellipse cx="180" cy="133" rx="58" ry="102"/>
      <path d="M78 133h204M180 31v113M99 72q81 41 162 0"/>
      <path d="M68 132a112 112 0 0 1 224 0" opacity=".55" strokeDasharray="2 6" />
    </g>
    <circle cx="180" cy="103" r="37" fill="#213f33" stroke="#ffd574" strokeWidth="2"/>
    <path d="M180 82v43m-14-29h28" stroke="#ffe597" strokeWidth="6" strokeLinecap="round"/>
    <g fill="#8ad4ae">
      <path d="M57 179C46 143 20 159 14 122c29 3 36 22 43 57ZM54 150c-22-17-24-36-14-55 16 15 15 38 14 55ZM304 169c6-40 24-49 42-53-4 30-28 33-42 53ZM304 142c-8-28-3-39 12-55 8 18 2 37-12 55Z"/>
    </g>
    <g stroke="#15261e" strokeLinejoin="round" strokeWidth="2.5">
      <path d="M28 178q88-20 152 15 62-35 152-15l-11 24q-66-12-141 21-70-31-141-21Z" fill="#72b49b"/>
      <path d="M44 154q67-16 136 21 68-34 136-21l5 39q-78-11-141 24-60-34-141-24Z" fill="#e3ac48"/>
      <path d="M180 211q-62-35-134-25l15-55q61-8 119 35 58-43 119-35l15 55q-72-10-134 25Z" fill="url(#parchment)"/>
      <path d="M180 166v45M80 146q38 0 77 25m-81-13q42 0 81 24m-84-12q34-1 67 13m140-37q-38 0-77 25m81-13q-42 0-81 24m84-12q-34-1-67 13" opacity=".56"/>
    </g>
    <path d="M113 183v41l9-8 9 11v-40" fill="#e48c65" stroke="#39291c" strokeWidth="1.5"/>
    <path d="m67 47 3 11 10 3-10 3-3 11-3-11-10-3 10-3ZM290 31l3 11 10 3-10 3-3 11-3-11-10-3 10-3Z" fill="#ffdd86"/>
  </svg>;
}
