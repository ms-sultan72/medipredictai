// Placeholder shown while an API call is in progress.
export default function Loading({ label = 'Loading…' }) {
  return (
    <div role="status" className="grid place-items-center gap-3 py-16 text-muted">
      <span className="size-8 animate-spin rounded-full border-[3px] border-line border-t-mustard" aria-hidden />
      {label}
    </div>
  )
}
