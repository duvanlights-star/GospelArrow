"use client";

import Form from "next/form";
import { useState } from "react";
import type { catalogue } from "@/lib/explore/library";
import { useGuideLanguage } from "@/components/study/StudyLanguage";

export function PassagePicker({ options, current }: { options: typeof catalogue; current: string }) {
  const [filter, setFilter] = useState("");
  const [language] = useGuideLanguage();
  const [value, setValue] = useState(current);
  const books = [...new Set(options.map(item => item.book))];
  const guided = options.filter(item => item.theme);
  const daily = guided.filter(item => item.day).sort((a, b) => a.day! - b.day!);
  const companions = guided.filter(item => item.companion);
  const support = guided.filter(item => item.support);
  const themes = [...new Set(guided.filter(item => item.course).map(item => item.theme))];
  const choices = !filter ? options : filter === "guided" ? guided : filter === "daily" ? daily
    : filter === "companions" ? companions : filter === "support" ? support
    : options.filter(item => item.theme === filter || item.book === filter);
  const selected = choices.some(item => item.key === value) ? value : choices[0].key;
  const field = "ga-control mt-1.5 min-h-12 w-full min-w-0 px-3 py-2 text-base font-normal text-[var(--text-primary)]";

  return <Form action="/explore" prefetch={false}
    className="ga-surface grid items-end gap-3 rounded-2xl p-4 text-sm font-bold text-[var(--text-secondary)] @md:grid-cols-2 @2xl:grid-cols-[1fr_1.2fr_auto] @2xl:gap-5">
    {language !== "en" && <input type="hidden" name="lang" value={language} />}
    <label className="min-w-0">Book or theme
      <select className={field} value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">All {options.length} passages</option>
        <optgroup label="Guided readings">
          <option value="guided">All {guided.length} guided readings</option>
          <option value="daily">All {daily.length} daily readings</option>
          <option value="companions">Learning path companions ({companions.length})</option>
          <option value="support">Church support ({support.length})</option>
        </optgroup>
        <optgroup label="Course themes">
          {themes.map(theme => <option key={theme}>{theme}</option>)}
        </optgroup>
        <optgroup label="Books of the Bible">
          {books.map(book => <option key={book}>{book}</option>)}
        </optgroup>
      </select>
    </label>
    <label className="min-w-0">Choose a passage
      <select className={field} name="passage" value={selected} onChange={event => setValue(event.target.value)}>
        {choices.map(item => <option key={item.key} value={item.key}>
          {filter === "daily" ? "Day " + item.day + " · " : ""}{item.reference}{item.theme && filter !== "daily" ? " · Guided" : ""}
        </option>)}
      </select>
    </label>
    <button className="min-h-12 rounded-xl bg-[var(--accent)] px-6 py-2 text-base font-bold text-black hover:bg-[var(--accent-hover)] @md:col-span-2 @2xl:col-span-1">
      Open passage <span aria-hidden="true">→</span>
    </button>
  </Form>;
}
