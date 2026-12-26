import { useId } from "react";

// Original landscape for the weekly reading and its home link.
export function WeekLandscape() {
  const id = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 360 200" preserveAspectRatio="xMaxYMax meet" className="h-full w-full">
      <defs>
        <linearGradient id={id + "-sky"}>
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset=".31" stopColor="white" />
        </linearGradient>
        <mask id={id + "-edge"}><rect width="360" height="200" fill={"url(#" + id + "-sky)"} /></mask>
      </defs>
      <g mask={"url(#" + id + "-edge)"}>
      <g fill="#e1af55" opacity=".17">
        <circle cx="221" cy="82" r="79" />
        <circle cx="221" cy="82" r="62" />
      </g>
      <circle cx="221" cy="82" r="43" fill="#ffdb83" />
      <path d="M0 158Q143 81 190 96T360 75V200H0Z" fill="#779478"/>
      <path d="M0 171 Q152 106 209 121 Q310 143 360 87 V200H0Z" fill="#4a7662" />
      <path d="M0 152 Q116 109 217 142 Q270 157 360 137V200H0Z" fill="#325c4a" />
      <path d="M78 200 Q92 176 174 167 Q270 156 255 141 Q249 136 208 132 Q277 134 278 148 Q277 162 215 174 Q166 183 163 200Z" fill="#e8b866"/>
      <path d="M148 68q9-2 14 4 5-9 13-9m-64-18q8 0 12 6 3-7 11-8m151-6q8 1 11 7 6-7 11-6" fill="none" stroke="#ffe0a2" strokeWidth="2.4" strokeLinecap="round" />
      <g>
        <path d="M181 131V102l15-18 17 18v30Z" fill="#fff2cd"/>
        <path d="M213 102h25v31l-25-1Z" fill="#ceb781"/>
        <path d="m177 104 19-23h25l21 23h-29l-17-18-15 18Z" fill="#713f2b"/>
        <path d="M192 77h8v9h-8Z" fill="#fff1bc"/>
        <path d="M189 77h14l-7-10Z" fill="#844e32"/>
        <path d="M196 68v-9m-4 4h8" stroke="#513e27" strokeWidth="2"/>
        <path d="M191 131v-13a5 5 0 0 1 10 0v13Zm1-29a4 4 0 1 0 8 0 4 4 0 1 0-8 0Zm27 9h4v11h-4Zm10 0h4v11h-4Z" fill="#345042"/>
      </g>
      <g fill="#213f33">
        <path d="M149 133c-17-17-2-59 5-66 6 11 18 55 0 66Zm121 7c-21-19-4-72 3-81 9 10 19 63 3 81ZM298 137c-13-15-6-44 1-54 9 11 14 40 4 54Z"/>
        <path d="M360 113q-21-2-33 21-24-9-41 13-47 4-77 53h151ZM0 142q40-11 60 8 38-2 55 14-50 13-65 36H0Z"/>
      </g>
      <g stroke="#b6bf81" opacity=".85" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M316 194q-1-21 7-41m-5 20q11-10 15-10m-16 21q-8-13-16-16m15 22 17-11m-65 14 6-16m-7 11-5-7M59 190l-7-23m4 13-9-6m11 10 8-11"/>
      </g>
      </g>
    </svg>
  );
}
