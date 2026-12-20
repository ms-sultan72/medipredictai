import { useState } from 'react'
import { Building2, Droplet, FileText, FlaskConical, HeartPulse, TrendingDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getPatientDashboard } from '../../services/dataService'
import { useApi } from '../../hooks/useApi'
import { greeting, longDate } from '../../utils/date'
import { HOSPITALS } from '../../data/hospitals'
import AIAssessmentCard from '../../components/patient/AIAssessmentCard'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import IconTile from '../../components/ui/IconTile'
import Loading from '../../components/ui/Loading'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import HealthTrendsChart, { METRICS } from '../../components/charts/HealthTrendsChart'
import ErrorState from '../../components/ui/ErrorState'

const VITAL_ICONS = { bp: HeartPulse, glucose: Droplet, chol: FlaskConical }

// Screen 2 — patient dashboard: AI health risk assessment card, vitals,
// one trends chart and recent records.
export default function PatientDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi(() => getPatientDashboard(user.id), [user.id])
  const [metric, setMetric] = useState('bp')

  return (
    <>
      <PageHeader title={`${greeting()}, ${user.firstName}`} subtitle={`Here is your health overview · ${longDate()}`} />

      <AIAssessmentCard patientId={user.id} />

      {error ? (
        <ErrorState title="Your health overview could not be loaded" message={error.message} onRetry={reload} />
      ) : loading || !data ? (
        <Loading label="Loading your health overview…" />
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-5">
            {data.vitals.map((v) => (
              <StatCard key={v.key} icon={VITAL_ICONS[v.key]} label={v.label} value={v.value} unit={v.unit} badge={<Badge tone={v.tone}>{v.status}</Badge>}>
                <div className="grid gap-0.5">
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    <TrendingDown className="size-4 text-ok" aria-hidden />
                    {v.change}
                  </p>
                  <p className="text-[13px] text-muted">{v.source}</p>
                </div>
              </StatCard>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card className="grid content-start gap-4 p-[22px]" aria-labelledby="trends-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="trends-title" className="heading-2">Health trends</h2>
                  <p className="text-[13px] text-muted">
                    {data.trends ? `Monthly readings, ${data.trends.firstMonth} – ${data.trends.lastMonth} ${data.trends.year}` : 'Monthly readings'}
                  </p>
                </div>
                <div role="group" aria-label="Choose a measure" className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-page p-1">
                  {Object.entries(METRICS).map(([key, m]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={metric === key}
                      data-metric={key}
                      onClick={() => setMetric(key)}
                      className={`min-h-9 rounded-[9px] px-3.5 text-sm ${
                        metric === key ? 'bg-card font-semibold text-brand shadow-[inset_0_0_0_1.5px_var(--color-mustard),var(--shadow-card)]' : 'font-medium text-muted'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              {data.trends ? (
                <HealthTrendsChart trends={data.trends} metricKey={metric} />
              ) : (
                <p className="py-10 text-center text-muted">Not enough monthly readings yet to draw a six-month chart.</p>
              )}
            </Card>

            <Card className="grid content-start gap-4 p-[22px]" aria-labelledby="recent-title">
              <div>
                <h2 id="recent-title" className="heading-2">Recent medical records</h2>
                <p className="text-[13px] text-muted">Latest visits from both hospitals</p>
              </div>
              <ul>
                {data.recentRecords.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 border-t border-line py-3 first:border-t-0">
                    <IconTile icon={Building2} tone={HOSPITALS[r.hospital].tone} size="sm" />
                    <div>
                      <p className="font-semibold">{r.diagnosis}</p>
                      <p className="text-[13px] text-muted">{HOSPITALS[r.hospital].name} · {r.date}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Button variant="secondary" icon={FileText} onClick={() => navigate('/patient/records')} id="view-records">
                View medical records
              </Button>
            </Card>
          </div>
          <p className="text-[13px] text-muted">Sample data: Ali Raza and all readings are fictional.</p>
        </>
      )}
    </>
  )
}
