// MediPredict logo: a heartbeat mark plus the two-tone wordmark.
// `onDark` is used on the navy sign-in panel (mustard outline + beating mark).
// `compact` hides the wordmark on small screens (mobile top bar).
export default function Logo({ onDark = false, compact = false }) {
  return (
    <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
      <span
        className={`grid size-[38px] flex-none place-items-center rounded-[11px] ${
          onDark ? 'animate-beat bg-[#1A3D63] text-mustard-bright shadow-[inset_0_0_0_1.5px_#E2B33C]' : 'bg-brand text-on-brand'
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
        </svg>
      </span>
      <span className={compact ? 'hidden lg:inline' : ''}>
        <span className={onDark ? 'text-white' : 'text-ink'}>Medi</span>
        <span className={onDark ? 'text-sky' : 'text-brand'}>Predict</span>
      </span>
    </div>
  )
}
