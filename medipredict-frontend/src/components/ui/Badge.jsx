import { CircleCheck, TriangleAlert } from 'lucide-react'

const TONES = {
  ok: 'bg-ok-bg text-ok',
  warn: 'bg-warn-bg text-warn',
  bad: 'bg-bad-bg text-bad',
  info: 'bg-soft text-brand',
  doc: 'bg-mustard-soft text-mustard-ink',
  neutral: 'border border-mustard bg-card text-muted',
}

const DEFAULT_ICONS = { ok: CircleCheck, warn: TriangleAlert, bad: TriangleAlert }

// Status pill. Colour is never the only signal: each tone also has an icon and a label.
// Pass icon={null} to hide the icon, or `leading` for a custom element (e.g. a live dot).
// `wrap` lets a long label break onto two lines on small screens.
export default function Badge({ tone = 'ok', icon, leading, wrap = false, children }) {
  const Icon = icon === undefined ? DEFAULT_ICONS[tone] : icon
  return (
    <span className={`inline-flex items-center gap-1.5 ${wrap ? 'text-left' : 'whitespace-nowrap'} rounded-full text-[13px] font-semibold ${tone === 'neutral' ? 'px-3 py-1.5' : 'py-[3px] pr-2.5 pl-2'} ${TONES[tone]}`}>
      {leading}
      {Icon && <Icon className="size-3.5" strokeWidth={2.2} aria-hidden />}
      {children}
    </span>
  )
}
