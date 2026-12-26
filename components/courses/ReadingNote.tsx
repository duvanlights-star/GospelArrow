export function ReadingNote({ heading, text }: { heading: string; text: string }) {
  return <aside aria-label={heading} className="my-4 border-s-2 border-[var(--accent)] ps-4 leading-7">
    <strong className="text-sm text-[var(--accent-hover)]">{heading}</strong>
    <p className="mt-1">{text}</p>
  </aside>;
}
