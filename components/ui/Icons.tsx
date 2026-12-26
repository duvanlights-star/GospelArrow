type IconProps = { className?: string };

export function Globe({ className = "size-5 shrink-0" }: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" /><ellipse cx="12" cy="12" rx="4.3" ry="9.5" />
    <path d="M2.5 12h19M4.6 6a20 20 0 0 0 14.8 0M4.6 18a20 20 0 0 1 14.8 0" />
  </svg>;
}

export function HomeIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="m3.5 10.5 8.5-7 8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 19.5v-9Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.5 21v-5.5h5V21" /></svg>;
}

export function BellIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17H9m9-2V11a6 6 0 0 0-12 0v4l-2 2h16l-2-2Zm-5 5h-2" /></svg>;
}

export function ReportIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M5 4v16m0-14h10l-2 3 2 3H5" /></svg>;
}

export function PencilIcon({ className = "h-4 w-4" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="m4 16.5-.7 3.7 3.7-.7L18.5 8a2.1 2.1 0 0 0-3-3L4 16.5Z" /><path strokeLinecap="round" d="m14 6 4 4" /></svg>;
}

export function TrashIcon({ className = "h-4 w-4" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16m-10 4v6m4-6v6M9 7V4h6v3m-9 0 1 13h8l1-13" /></svg>;
}

export function CommunityIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M7 18.5 4 20v-3.5A7 7 0 0 1 3 13a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7 7 7 0 0 1-7 7h-4a7 7 0 0 1-3-.7Z" /><path strokeLinecap="round" d="M8 13h.01M12 13h.01M16 13h.01" /></svg>;
}

export function SparkIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6.5 11.5.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z" /></svg>;
}

export function HeartIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M20.8 8.7c0 5.5-8.8 10.3-8.8 10.3S3.2 14.2 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" /></svg>;
}

export function BookIcon({ className = "h-5 w-5" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15ZM4 20.5A2.5 2.5 0 0 1 6.5 18H20" /></svg>;
}

export function ListIcon({ className = "h-4 w-4" }: IconProps) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path strokeLinecap="round" d="M8 6h12M8 12h12M8 18h12" /><path strokeLinecap="round" strokeWidth="2.4" d="M4 6h.01M4 12h.01M4 18h.01" /></svg>;
}
