import type { CourseId } from "@/lib/courses/curriculum";

// Small self-contained illustrations for the three course covers.
export function CourseArt({ course, className }: { course: CourseId; className?: string }) {
  const tones = {
    promise: ["#182a44", "#385675", "#ecb576", "#14253b"],
    jesus: ["#45312f", "#975445", "#f7c074", "#402b2a"],
    church: ["#183738", "#367365", "#d0d796", "#142e32"],
  }[course];
  const gradient = "sky-" + course;
  return <svg viewBox="0 0 360 150" fill="none" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id={gradient} x2="0" y2="1">
        <stop stopColor={tones[0]} /><stop offset=".7" stopColor={tones[1]} /><stop offset="1" stopColor={tones[2]} />
      </linearGradient>
    </defs>
    <path d="M0 0h360v150H0Z" fill={`url(#${gradient})`} />
    <g fill="#ffebba">
      {[[31,27],[69,43],[85,16],[125,57],[168,19],[200,37],[267,19],[305,62],[329,29]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r={x % 3 ? 1 : 1.65} opacity=".9"/>)}
      <path d="m108 19 2 9 9 2-9 2-2 9-2-9-9-2 9-2ZM298 23l1.5 6 6 1.5-6 1.5-1.5 6-1.5-6-6-1.5 6-1.5Z"/>
    </g>
    {course === "promise" ? <path d="M253 19a20 20 0 1 0 21 29 24 24 0 0 1-21-29Z" fill="#ffe1a3"/>
      : <circle cx="238" cy="67" r="36" fill="#ffdc8a"/>}
    <path d="M0 82 44 64 122 95 179 56 251 91 303 71 360 84V150H0Z" fill={tones[1]}/>
    <path d="M0 93Q52 76 173 111T360 90V150H0Z" fill={tones[0]} opacity=".74"/>
    <path d="M0 119Q74 138 180 109T360 103V150H0Z" fill={tones[3]}/>
    {course === "promise" && <>
      <path d="m125 120 31-53 63 8 19 38-55 8Z" fill="#ecbb74"/>
      <path d="m125 120 31-53 27 54Z" fill="#885540"/>
      <path d="m142 120 14-43 9 43Z" fill="#ffda91"/>
      <path d="m119 122 37-55 32 59m26-51 26 43m-85-56v13" stroke="#ffe2a8" strokeWidth="1.6"/>
      <path d="M143 130h99m-87 6h62" stroke="#ecbb74" opacity=".65"/>
    </>}
    {course === "jesus" && <>
      <path d="M179 106v-68m-20 21h40" stroke="#33241e" strokeWidth="8"/>
      <path d="M79 122q106-65 206-11l-19 10-105 18Z" fill={tones[3]}/>
      <path d="M144 150c101-23-61-32 31-50-47 20 107 20 25 50Z" fill="#ffd595"/>
      <path d="M232 45q8-11 17-4 6-11 16-9" stroke={tones[0]} strokeWidth="2"/>
    </>}
    {course === "church" && <>
      <path d="M90 119V87l28-18 25 18v32Zm124 0V79l26-17 26 17v40Z" fill="#bb8b55"/>
      <path d="M137 119V69l44-32 40 32v50Z" fill="#ffe1a3"/>
      <path d="M132 71 181 34l46 37M84 88l34-21 22 14m77-7 23-14 31 19" stroke="#163036" strokeWidth="6"/>
      <path d="M166 120V98a13 13 0 0 1 26 0v22m-44-31V76h9v13m43 0V76h9v13" fill="#2a4b46"/>
      <path d="M179 49v24m-9-16h18" stroke="#835035" strokeWidth="4"/>
      <path d="M99 100h20m113-8h20" stroke="#ffe6aa" strokeWidth="9" strokeDasharray="7 6"/>
      <path d="M67 128h218m-177 6h133" stroke="#d7dd94" opacity=".7"/>
    </>}
  </svg>;
}
