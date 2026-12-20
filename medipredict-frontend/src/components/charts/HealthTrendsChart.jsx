import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// Settings for the three measures the patient can switch between.
export const METRICS = {
  bp: {
    label: 'Blood pressure',
    unit: 'mmHg',
    domain: [60, 150],
    ticks: [60, 90, 120, 150],
    target: { value: 130, label: 'Target systolic under 130' },
    sourceKey: 'bpSource',
    series: [
      { dataKey: 'systolic', name: 'Systolic', color: 'var(--color-chart-1)' },
      { dataKey: 'diastolic', name: 'Diastolic', color: 'var(--color-chart-2)' },
    ],
  },
  glucose: {
    label: 'Glucose',
    unit: 'mg/dL',
    domain: [90, 125],
    ticks: [90, 100, 110, 120],
    target: { value: 100, label: 'Normal fasting under 100' },
    sourceKey: 'glucoseSource',
    series: [{ dataKey: 'glucose', name: 'Fasting glucose', color: 'var(--color-chart-1)' }],
  },
  chol: {
    label: 'Cholesterol',
    unit: 'mg/dL',
    domain: [180, 240],
    ticks: [180, 200, 220, 240],
    target: { value: 200, label: 'Desirable under 200' },
    sourceKey: 'cholesterolSource',
    series: [{ dataKey: 'cholesterol', name: 'Total cholesterol', color: 'var(--color-chart-1)' }],
  },
}

const axisTick = { fill: 'var(--color-muted)', fontSize: 12 }

// Health trends line chart (Recharts): dashed target line, value labels at the
// line ends, a tooltip that names the hospital of each reading, and a
// "Show the numbers" table for screen-reader users.
export default function HealthTrendsChart({ trends, metricKey }) {
  const metric = METRICS[metricKey]
  const { points, year } = trends
  const last = points.length - 1
  const description = `${metric.label} from ${points[0].month} to ${points[last].month} ${year}: ${metric.series
    .map((s) => `${s.name} ${points[0][s.dataKey]} to ${points[last][s.dataKey]}`)
    .join('; ')} ${metric.unit}`

  return (
    <div className="grid gap-2">
      <div role="img" aria-label={description} className="h-[240px] sm:h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 12, right: metric.series.length > 1 ? 96 : 80, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="month" tick={axisTick} tickLine={false} axisLine={false} padding={{ left: 12, right: 12 }} />
            <YAxis domain={metric.domain} ticks={metric.ticks} tick={axisTick} tickLine={false} axisLine={false} width={40} />
            <ReferenceLine
              y={metric.target.value}
              stroke="var(--color-muted)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
              label={{ value: metric.target.label, position: 'insideBottomLeft', fill: 'var(--color-muted)', fontSize: 12, dy: 20 }}
            />
            <Tooltip content={<TrendTooltip metric={metric} year={year} />} cursor={{ stroke: 'var(--color-muted)', strokeOpacity: 0.5 }} />
            {metric.series.map((s) => (
              <Line
                key={s.dataKey}
                type="linear"
                dataKey={s.dataKey}
                name={s.name}
                stroke={s.color}
                strokeWidth={2.5}
                dot={{ r: 4.5, fill: s.color, stroke: 'var(--color-card)', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: s.color, stroke: 'var(--color-card)', strokeWidth: 2 }}
                isAnimationActive={false}
                label={(props) => <EndLabel {...props} last={last} text={metric.series.length > 1 ? s.name : metric.unit} />}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <details>
        <summary className="flex min-h-8 cursor-pointer items-center text-sm font-medium text-brand">Show the numbers</summary>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="border-b border-line px-2.5 py-2 text-left font-medium text-muted">Month</th>
                {metric.series.map((s) => (
                  <th key={s.dataKey} className="border-b border-line px-2.5 py-2 text-left font-medium text-muted">
                    {s.name} ({metric.unit})
                  </th>
                ))}
                <th className="border-b border-line px-2.5 py-2 text-left font-medium text-muted">Hospital</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.month}>
                  <td className="border-b border-line px-2.5 py-2">
                    {p.month} {year}
                  </td>
                  {metric.series.map((s) => (
                    <td key={s.dataKey} className="border-b border-line px-2.5 py-2">
                      {p[s.dataKey] ?? '—'}
                    </td>
                  ))}
                  <td className="border-b border-line px-2.5 py-2">{p[metric.sourceKey] ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}

// Value + name written just after the last point of each line.
function EndLabel({ x, y, index, value, last, text }) {
  if (index !== last || value == null) return null
  return (
    <text x={x + 12} y={y + 4} fontSize={13} fill="var(--color-ink)">
      <tspan fontWeight={700}>{value}</tspan>
      <tspan dx={5} fill="var(--color-muted)">
        {text}
      </tspan>
    </text>
  )
}

function TrendTooltip({ active, payload, label, metric, year }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="rounded-[10px] bg-ink px-3 py-2 text-[13px] leading-snug whitespace-nowrap text-card" data-testid="chart-tooltip">
      <b>
        {label} {year}
      </b>
      {metric.series.map((s) => (
        <div key={s.dataKey}>
          <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: s.color }} />
          {s.name}: <b>{row[s.dataKey] ?? '—'}</b> {metric.unit}
        </div>
      ))}
      {row[metric.sourceKey] && <div className="mt-0.5 opacity-75">{row[metric.sourceKey]}</div>}
    </div>
  )
}
