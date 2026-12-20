// Page title (mustard heading), subtitle and optional actions on the right.
export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[clamp(26px,3vw,32px)] leading-tight font-bold tracking-tight text-mustard-ink">{title}</h1>
        {subtitle && <p className="mt-1.5 text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
