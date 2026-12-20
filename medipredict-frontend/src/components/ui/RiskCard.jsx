import { Droplet, FlaskConical, HeartPulse, Info } from 'lucide-react'
import { LEVELS } from '../../utils/risk'
import Badge from './Badge'
import IconTile from './IconTile'

const ICONS = { diabetes: Droplet, cardio: HeartPulse, kidney: FlaskConical }

// One disease assessment: risk level (green / amber / red), score, 3-step meter,
// a beginner-friendly explanation and the health indicators that mattered most.
// `risk` comes from predictionService.js (mock or Flask, same shape).
export default function RiskCard({ risk }) {
  const level = LEVELS[risk.level] ?? LEVELS.unknown
  const unknown = risk.level === 'unknown'
  return (
    <article className="grid content-start gap-3 rounded-[14px] border border-edge bg-card p-[18px]" data-level={risk.level} data-disease={risk.key}>
      <div className="flex items-center gap-2.5">
        <IconTile icon={ICONS[risk.key] ?? Info} />
        <h3 className="flex-1 font-semibold">{risk.name}</h3>
      </div>
      <div>
        <Badge tone={level.tone} icon={unknown ? Info : undefined}>
          {level.label}
        </Badge>
      </div>
      <div className="flex items-baseline justify-between text-sm text-muted">
        {risk.scoreLabel}
        <b className={`text-[26px] tracking-tight ${level.text}`} data-score>
          {risk.scoreText}
        </b>
      </div>
      <div className="grid grid-cols-3 gap-1" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className="h-2 rounded-full" style={{ background: i <= level.segments ? level.color : 'var(--color-line)' }} />
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>Low</span>
        <span>Moderate</span>
        <span>High</span>
      </div>
      <div className="grid gap-0.5 rounded-[10px] bg-page px-3 py-2.5 text-sm leading-normal">
        <b className="text-[13px] font-semibold text-muted">What this means</b>
        <p data-summary>{risk.summary}</p>
      </div>
      {risk.factors.length > 0 && (
        <div className="grid gap-1.5">
          <b className="text-[13px] font-semibold text-muted">Relevant health indicators</b>
          <ul aria-label="Relevant health indicators" className="grid gap-1.5 text-sm">
            {risk.factors.map((f) => (
              <li key={f.text} className="relative grid gap-px pl-3.5">
                <span className="absolute top-2 left-0 size-1.5 rounded-full bg-current opacity-55" aria-hidden />
                <span>{f.text}</span>
                {f.detail && (
                  <small className={`text-[12.5px] ${f.effect === 'raises' ? 'text-warn' : f.effect === 'lowers' ? 'text-ok' : 'text-muted'}`}>
                    {f.effect === 'raises' ? '↑ ' : f.effect === 'lowers' ? '↓ ' : ''}
                    {f.detail}
                  </small>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
