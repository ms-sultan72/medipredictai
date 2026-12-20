// Row of toggle pills with counts, e.g. "All hospitals 6".
export default function FilterChips({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            data-filter={o.id}
            onClick={() => onChange(o.id)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] font-medium ${
              on ? 'border-brand bg-brand text-on-brand' : 'border-mustard bg-card text-ink hover:bg-soft'
            }`}
          >
            {o.label}
            <span className={`rounded-full px-2 text-[13px] ${on ? 'bg-white/20' : 'bg-page text-muted'}`}>{o.count}</span>
          </button>
        )
      })}
    </div>
  )
}
