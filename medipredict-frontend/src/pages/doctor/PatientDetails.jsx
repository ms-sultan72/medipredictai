import { useState } from 'react'
import { ArrowLeft, Building2, FileText, Info, Zap } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { getPatient } from '../../services/dataService'
import { getRiskAssessment, topRisk } from '../../services/predictionService'
import { useApi } from '../../hooks/useApi'
import { BOTH_HOSPITALS, HOSPITALS, HOSPITAL_ORDER } from '../../data/hospitals'
import { LEVELS, SHORT_NAMES } from '../../utils/risk'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable from '../../components/ui/DataTable'
import Disclaimer from '../../components/ui/Disclaimer'
import HospitalName from '../../components/ui/HospitalName'
import Loading from '../../components/ui/Loading'
import ErrorState from '../../components/ui/ErrorState'
import PredictionLabel from '../../components/ui/PredictionLabel'
import RiskCard from '../../components/ui/RiskCard'
import Tabs, { TabPanel } from '../../components/ui/Tabs'

const TABS = [
  { id: 'history', label: 'Medical History', icon: FileText },
  { id: 'risk', label: 'Risk Assessment', icon: Zap },
]

// Indicators the models used: latest value of each across both hospitals, plus the patient profile.
const indicatorColumns = [
  { key: 'label', label: 'Indicator', render: (r) => <b className="font-semibold">{r.label}</b> },
  { key: 'value', label: 'Latest value' },
  { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status.tone} icon={r.status.tone === 'neutral' ? Info : undefined}>{r.status.label}</Badge> },
  { key: 'source', label: 'Source' },
]

// Screen 5 — one patient's profile with Medical History and Risk Assessment tabs.
export default function PatientDetails() {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const backTo = location.state?.back ?? '/doctor'
  const { data: patient, loading, error, reload } = useApi(() => getPatient(patientId), [patientId])
  // The risk assessment for THIS patient, from the same prediction service the patient uses.
  const assessment = useApi(() => getRiskAssessment(patientId), [patientId])
  const [tab, setTab] = useState('history')

  const backButton = (
    <div>
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate(backTo)} id="back-button">
        Back to dashboard
      </Button>
    </div>
  )

  if (error) return <>{backButton}<ErrorState title="This patient could not be loaded" message={error.message} onRetry={reload} /></>
  if (loading) return <>{backButton}<Loading label="Loading patient…" /></>
  if (!patient) return <>{backButton}<Card className="p-6">No patient found with ID {patientId}.</Card></>

  const top = assessment.data ? topRisk(assessment.data.predictions) : null
  const hospitals = HOSPITAL_ORDER.filter((key) => patient.records.some((r) => r.hospital === key))
  const labs = patient.records.flatMap((r) => r.labs.map((l, i) => ({ ...l, id: `${r.id}-${i}`, date: r.date, hospital: r.hospital })))

  const recordColumns = [
    { key: 'hospital', label: 'Hospital', hideLabel: true, render: (r) => <HospitalName hospital={r.hospital} /> },
    { key: 'date', label: 'Visit date' },
    { key: 'diagnosis', label: 'Diagnosis' },
    { key: 'prescription', label: 'Prescription', render: (r) => r.prescriptions.map((p) => p.name).join(', ') },
  ]
  const labColumns = [
    { key: 'test', label: 'Test', hideLabel: true, render: (l) => <b className="font-semibold">{l.test}</b> },
    { key: 'result', label: 'Result' },
    { key: 'status', label: 'Status', render: (l) => <Badge tone={l.tone}>{l.status}</Badge> },
    { key: 'date', label: 'Date' },
    { key: 'hospital', label: 'Hospital', render: (l) => HOSPITALS[l.hospital].name },
  ]

  return (
    <>
      {backButton}

      <Card className="flex flex-wrap items-center gap-[18px] p-[22px]" aria-labelledby="patient-name">
        <Avatar initials={patient.initials} size="lg" />
        <div className="grid flex-[1_1_320px] gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 id="patient-name" className="text-[clamp(26px,3vw,32px)] leading-tight font-bold tracking-tight text-mustard-ink">{patient.name}</h1>
            {top && (
              <Badge tone={LEVELS[top.level].tone}>
                {LEVELS[top.level].label} · {SHORT_NAMES[top.key]}
              </Badge>
            )}
          </div>
          <p className="text-muted">
            {patient.id} · {patient.age} years · {patient.sex} · Blood group {patient.bloodGroup} · BMI {patient.bmi}
          </p>
          <div className="flex flex-wrap gap-2">
            {hospitals.map((h) => (
              <span key={h} className="inline-flex items-center gap-1.5 rounded-full border border-mustard px-3 py-1 text-[13px] font-medium">
                <Building2 className="size-[15px] text-brand" aria-hidden />
                {HOSPITALS[h].name}
              </span>
            ))}
          </div>
        </div>
        <div className="grid gap-0.5 max-md:w-full max-md:border-t max-md:border-line max-md:pt-3 md:text-right">
          <span className="text-[13px] text-muted">Last visit</span>
          <b className="text-lg">{patient.lastVisit}</b>
          <span className="text-[13px] text-muted">{patient.records.length} visits on record</span>
        </div>
      </Card>

      <Tabs tabs={TABS} value={tab} onChange={setTab} label="Patient sections" />

      {tab === 'history' ? (
        <TabPanel id="history">
          <Card className="overflow-hidden" aria-labelledby="history-title">
            <div className="p-5 pb-4">
              <h2 id="history-title" className="heading-2">Medical records</h2>
              <p className="text-[13px] text-muted">{patient.records.length} visits from {hospitals.length} hospitals, newest first</p>
            </div>
            <DataTable columns={recordColumns} rows={patient.records} caption="Medical records" />
          </Card>
          <Card className="overflow-hidden" aria-labelledby="labs-title">
            <div className="p-5 pb-4">
              <h2 id="labs-title" className="heading-2">Laboratory results</h2>
              <p className="text-[13px] text-muted">All tests from both hospitals, newest first</p>
            </div>
            <DataTable columns={labColumns} rows={labs} caption="Laboratory results" />
          </Card>
        </TabPanel>
      ) : (
        <TabPanel id="risk">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="heading-2">Disease risk assessment</h2>
              <p className="text-[13px] text-muted" id="risk-source">
                Generated from {patient.records.length} records at {BOTH_HOSPITALS}, linked by patient ID {patient.id}.
              </p>
            </div>
            <PredictionLabel />
          </div>
          {assessment.error ? (
            <ErrorState title="The risk assessment could not be loaded" message={assessment.error.message} onRetry={assessment.reload} id="risk-error" />
          ) : assessment.loading || !assessment.data ? (
            <Loading label="Running the risk assessment…" />
          ) : (
            <>
              <Disclaimer forDoctor />
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
                {assessment.data.predictions.map((r) => (
                  <RiskCard key={r.key} risk={r} />
                ))}
              </div>
            </>
          )}
          <Card className="overflow-hidden" aria-labelledby="indicators-title" id="indicators">
            <div className="p-5 pb-4">
              <h2 id="indicators-title" className="heading-2">Health indicators used</h2>
              <p className="text-[13px] text-muted">Latest reading of each indicator across both hospitals</p>
            </div>
            <DataTable columns={indicatorColumns} rows={patient.indicators} rowKey="label" caption="Health indicators used" />
          </Card>
        </TabPanel>
      )}
    </>
  )
}
