import { Eye, FileText, Search, ShieldAlert, Users } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDoctorOverview, searchPatients } from '../../services/dataService'
import { PREDICTION_MODE } from '../../services/predictionService'
import { useApi } from '../../hooks/useApi'
import { greeting, longDate } from '../../utils/date'
import { LEVELS, SHORT_NAMES } from '../../utils/risk'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable from '../../components/ui/DataTable'
import ErrorState from '../../components/ui/ErrorState'
import IconTile from '../../components/ui/IconTile'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'

// Screen 4 — doctor dashboard. Patients are not listed until the doctor searches
// by name or patient ID. The search is kept in the address (?q=) so Back restores it.
export default function DoctorDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const started = query.trim().length >= 2

  const overview = useApi(() => getDoctorOverview(user.id), [user.id])
  const results = useApi(() => searchPatients(user.id, query), [user.id, query])
  const patients = started ? results.data ?? [] : []

  function setQuery(value) {
    setParams(value ? { q: value } : {}, { replace: true })
  }

  function openPatient(id) {
    navigate(`/doctor/patients/${id}`, { state: { back: `/doctor${query ? `?q=${encodeURIComponent(query)}` : ''}` } })
  }

  const columns = [
    {
      key: 'name',
      label: 'Patient',
      hideLabel: true,
      render: (p) => (
        <div className="flex items-center gap-3">
          <Avatar initials={p.initials} />
          <div>
            <p className="font-semibold">{p.name}</p>
            <p className="text-[13px] text-muted">{p.id}</p>
          </div>
        </div>
      ),
    },
    { key: 'age', label: 'Age', render: (p) => `${p.age} · ${p.sex}` },
    { key: 'lastVisit', label: 'Last visit' },
    {
      key: 'risk',
      label: PREDICTION_MODE === 'mock' ? 'Highest risk (demo)' : 'Highest risk',
      render: (p) => {
        if (!p.topRisk) return <span className="text-[13px] text-muted">Not available</span>
        const level = LEVELS[p.topRisk.level]
        return (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Badge tone={level.tone}>{level.short}</Badge>
            <span className="text-[13px] text-muted">
              {SHORT_NAMES[p.topRisk.key]} {p.topRisk.scoreText}
            </span>
          </div>
        )
      },
    },
    {
      key: 'action',
      srLabel: 'Action',
      end: true,
      render: (p) => (
        <Button variant="secondary" size="sm" icon={Eye} onClick={() => openPatient(p.id)} data-patient={p.id}>
          View patient
        </Button>
      ),
    },
  ]

  const stats = overview.data
  const risk = stats?.riskOverview

  return (
    <>
      <PageHeader title={`${greeting()}, ${user.name}`} subtitle={`${user.subtitle} · ${longDate()}`} />

      {overview.error ? (
        <ErrorState title="Your overview could not be loaded" message={overview.error.message} onRetry={overview.reload} />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-5" id="doctor-stats">
          <StatCard icon={Users} label="Assigned patients" value={stats?.assignedPatients ?? '–'} unit="patients">
            <p className="text-[13px] text-muted">Records linked by patient ID</p>
          </StatCard>
          <StatCard
            icon={ShieldAlert}
            label="Patient risk overview"
            value={risk ? risk.high : '–'}
            unit="high risk"
            badge={risk?.high ? <Badge tone="bad">Needs review</Badge> : null}
          >
            <div className="grid gap-1" id="risk-overview">
              {risk ? (
                <p className="flex flex-wrap gap-1.5">
                  <Badge tone="warn">{risk.moderate} moderate</Badge>
                  <Badge tone="ok">{risk.low} low</Badge>
                </p>
              ) : (
                stats && <p className="text-[13px] text-muted">Risk results are not available right now</p>
              )}
              <p className="text-[13px] text-muted">Highest risk per patient{PREDICTION_MODE === 'mock' ? ' · demonstration results' : ''}</p>
            </div>
          </StatCard>
          <StatCard icon={FileText} label="Medical records" value={stats?.totalRecords ?? '–'} unit="records">
            <p className="text-[13px] text-muted">From 2 connected hospitals</p>
          </StatCard>
        </div>
      )}

      <Card className="overflow-hidden" aria-labelledby="patients-title">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 pb-4">
          <div>
            <h2 id="patients-title" className="heading-2">My patients</h2>
            <p className="text-[13px] text-muted">Search by name or patient ID to open a record</p>
          </div>
          <label htmlFor="patient-search" className="flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-line bg-card px-3.5 text-muted focus-within:border-mustard sm:w-[300px]">
            <Search className="size-5 flex-none" strokeWidth={1.9} aria-hidden />
            <span className="sr-only">Search patients</span>
            <input
              id="patient-search"
              type="search"
              autoComplete="off"
              placeholder="Search by name or ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-11 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
            />
          </label>
        </div>

        {!started && (
          <div className="grid justify-items-center gap-2 border-t border-line px-4 py-7 text-center text-muted" id="search-start">
            <IconTile icon={Search} />
            <p className="font-semibold text-ink">Search for a patient</p>
            <p className="text-[13px]">Type a name or patient ID, for example Fatima or MP-1003.</p>
          </div>
        )}

        {started && patients.length > 0 && (
          <>
            <p role="status" className="px-5 pb-3.5 text-sm text-muted">
              {patients.length} {patients.length > 1 ? 'patients' : 'patient'} found for “{query.trim()}”
            </p>
            <DataTable columns={columns} rows={patients} caption="Search results" />
          </>
        )}

        {started && results.error && (
          <div className="border-t border-line p-4">
            <ErrorState title="Search failed" message={results.error.message} onRetry={results.reload} />
          </div>
        )}

        {started && !results.loading && !results.error && patients.length === 0 && (
          <div className="grid justify-items-center gap-2 border-t border-line px-4 py-7 text-center text-muted" id="search-empty">
            <p>No patient found for “{query.trim()}”. Check the name or ID and try again.</p>
            <Button variant="ghost" size="sm" onClick={() => setQuery('')}>
              Clear search
            </Button>
          </div>
        )}
      </Card>
      <p className="text-[13px] text-muted">All patients and results are fictional. Hospital names are used for illustration only.</p>
    </>
  )
}
