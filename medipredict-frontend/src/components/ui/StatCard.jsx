import Card from './Card'
import IconTile from './IconTile'

// Number card: icon + optional status badge, label, big value with unit, then extra lines.
export default function StatCard({ icon, label, value, unit, badge, children }) {
  return (
    <Card as="article" className="grid content-start gap-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <IconTile icon={icon} />
        {badge}
      </div>
      <div>
        <p className="mb-1.5 font-medium text-muted">{label}</p>
        <p className="text-[34px] leading-none font-bold tracking-tight">
          {value}
          <span className="ml-1.5 text-[15px] font-medium tracking-normal text-muted">{unit}</span>
        </p>
      </div>
      {children}
    </Card>
  )
}
