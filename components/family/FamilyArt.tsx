export function FamilyArt() {
  return (
    <svg viewBox="0 0 360 224" aria-hidden="true" focusable="false" fill="none" className="block h-auto w-full">
      <defs>
        <linearGradient id="family-sky" x2="0" y2="1">
          <stop stopColor="#162c45" /><stop offset=".52" stopColor="#436275" /><stop offset="1" stopColor="#efa969" />
        </linearGradient>
        <clipPath id="family-window"><path d="M66 180v-69a111 101 0 0 1 222 0v69Z" /></clipPath>
      </defs>
      <g clipPath="url(#family-window)">
        <path fill="url(#family-sky)" d="M65 6h225v176H65Z" />
        <path fill="#ffdfa1" d="M215 24a24 24 0 1 0 22 38 29 29 0 0 1-22-38Z" />
        <g fill="#ffefc2">
          {[[74, 82], [99, 65], [115, 82], [143, 45], [123, 32], [160, 28], [177, 64], [146, 98], [195, 91], [234, 44], [250, 69], [274, 97]].map(([x, y]) =>
            <circle key={x} cx={x} cy={y} r={y % 2 ? 1.8 : 1.2} />)}
          <path d="m125 52 2 7 6 2-6 2-2 7-2-7-6-2 6-2Zm34 12 1 5 5 1-5 1-1 5-1-5-5-1 5-1Zm82 13 1 6 6 1-6 2-1 6-2-6-6-2 6-1Z" />
        </g>
        <path fill="#345354" d="M60 129q36-29 91-8t97-9l43-8v81H60Z" />
        <path fill="#193739" d="M57 131q42 27 100 8t132 2v46H57Z" />
        <path fill="#ce8760" d="M185 153v-32l19-14 17 14v32ZM232 151v-43l14-10 15 10v43Z" />
        <path d="m180 124 24-19 22 18m2-12 18-15 19 14" stroke="#382f31" strokeWidth="5" strokeLinecap="round" />
        <path fill="#ffdc8c" d="M192 132h7v8h-7Zm16-4h6v8h-6Zm29-15h6v10h-6Zm11 0h6v10h-6Z" />
        <path d="M54 164q83-37 130-16t120-20v67H54Z" fill="#132827" />
      </g>
      <path d="M66 180v-69a111 101 0 0 1 222 0v69" stroke="#b48b58" strokeWidth="5" />
      <path d="M21 179h315l20 12H5Z" fill="#915538" />
      <path d="M5 190h351v6H5Z" fill="#5c3c2c" />
      <path d="M68 162q3-44-13-61m13 58q7-35 22-46m-23 39q-11-18-30-24" stroke="#a2c39b" strokeWidth="2.5" />
      <path fill="#659779" d="M64 121q-24-9-17-35 22 9 17 35Zm2 30q-35-1-40-26 27 2 40 26Zm4-17q-1-29 22-37 0 22-22 37Z" />
      <path fill="#9fc388" d="M74 151q8-26 34-28-3 19-34 28Zm-10-12q-23-9-26-26 20 1 26 26Z" />
      <path d="M45 150h46l-6 32H51Z" fill="#d8794d" />
      <path d="M43 149h50v7H43Z" fill="#efa777" />
      <path d="m49 162 9 8 9-8 9 8 10-8" stroke="#f3bf83" strokeWidth="2" />
      <path d="M278 157h17c21 0 15 22-3 18" stroke="#eac480" strokeWidth="5" />
      <path d="M252 151h44q0 34-22 34t-22-34Z" fill="#f3d9a1" />
      <ellipse cx="274" cy="151" rx="22" ry="4" fill="#a96c45" stroke="#f5dfaf" strokeWidth="2" />
      <path d="M269 141q6-5 0-11t0-12m10 22q6-4 0-11" stroke="#ffedcd" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <path d="m85 198 16-35 74 9 75-9 20 35-90 12Z" fill="#825237" stroke="#d69252" strokeWidth="3" />
      <path d="M91 194l12-38q40-10 74 10v39q-42-17-86-11Z" fill="#f6e2ae" />
      <path d="M177 166q37-20 72-10l13 38q-42-6-85 11Z" fill="#ffedc5" />
      <path d="M112 167q26-5 53 5m-56 4q26-5 56 5m-59 4q28-5 59 5m25-18q20-9 48-5m-48 14q21-9 52-5m-52 14q20-9 54-5" stroke="#be995d" strokeWidth="2" strokeLinecap="round" />
      <path fill="#bd5435" d="m207 161 7-2 12 55-7-3-4 5Z" />
    </svg>
  );
}
