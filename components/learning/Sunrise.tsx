export function Sunrise() {
  return <svg aria-hidden="true" viewBox="0 0 320 290" preserveAspectRatio="xMaxYMid slice"
    className="absolute inset-y-0 right-0 hidden h-full w-[32%] @lg/scripture:block">
    <defs>
      <linearGradient id="dawn" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#92c2b9"/><stop offset=".55" stopColor="#ffe4a0"/><stop offset="1" stopColor="#d5985b"/>
      </linearGradient>
      <linearGradient id="shore" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#ffdc8d"/><stop offset="1" stopColor="#609d92"/>
      </linearGradient>
    </defs>
    <path d="M66 0H320V290H0Q108 197 66 0" fill="#dba84a"/>
    <path d="M71 0H320V290H8Q113 197 71 0" fill="url(#dawn)"/>
    <circle cx="211" cy="117" r="48" fill="#fff5c3"/>
    <path d="M100 65h75l-50 4zm141 16h74l-42 5z" fill="#fff6d0"/>
    <path d="M81 120L116 101 184 153 300 69 320 81V186H74Z" fill="#719a85"/>
    <path d="M81 114L150 129 222 173 320 99V187H71Z" fill="#386e61"/>
    <path d="M74 164H320V290H8Q58 240 74 164" fill="url(#shore)"/>
    <path d="M144 172h129m-106 9h70m-60 12h95m-107 19h68m-42 12h85m-92 32h55" stroke="#fff1bc" strokeWidth="3" strokeLinecap="round"/>
    <path d="M66 202q69 3 133 88H8q38-39 58-88m150 88q37-52 104-54v54" fill="#2f6353"/>
    <path d="M36 263q92-7 170 27H8zm227-53 24-99 28 99h-22v57h-12v-57zm-15 36 15-63 13 63zm-179 2 24-105 27 105zm30-10 23-61 16 61z" fill="#1b463f"/>
    <path d="M124 37q10-2 17 7 3-10 13-13m4 20q7-1 12 6 1-8 9-9" fill="none" stroke="#305248" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}
