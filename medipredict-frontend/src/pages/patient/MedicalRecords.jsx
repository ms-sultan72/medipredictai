import { useState } from 'react'
import { Eye, Pill, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getMedicalRecords } from '../../services/dataService'
import { useApi } from '../../hooks/useApi'
import { BOTH_HOSPITALS, HOSPITALS, HOSPITAL_ORDER } from '../../data/hospitals'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable from '../../components/ui/DataTable'
import FilterChips from '../../components/ui/FilterChips'
import HospitalName from '../../components/ui/HospitalName'
import ErrorState from '../../components/ui/ErrorState'
import Loading from '../../components/ui/Loading'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'

const FILTERS = [{ id: 'ALL', label: 'All hospitals' }, ...HOSPITAL_ORDER.map((key) => ({ id: key, label: HOSPITALS[key].name }))]

// True when the search text appears in the visit's diagnosis, date, doctor,
// hospital, prescriptions or laboratory tests.
function matches(record, text) {
  if (!text) return true
  const haystack = [record.diagnosis, record.date, record.doctor, HOSPITALS[record.hospital].name, ...record.prescriptions.map((p) => p.name), ...record.labs.map((l) => l.test)]
    .join(' ')
    .toLowerCase()
  return haystack.includes(text)
}

// Screen 3 — medical records from both hospitals (linked by the patient's unique ID),
// a hospital filter, a search box and a details window.
export default function MedicalRecords() {
  const { user } = useAuth()
  const { data: records, loading, error, reload } = useApi(() => getMedicalRecords(user.id), [user.id])
  const [filter, setFilter] = useState('ALL')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const text = query.trim().toLowerCase()
  const rows = !records ? [] : records.filter((r) => (filter === 'ALL' || r.hospital === filter) && matches(r, text))
  const options = FILTERS.map((f) => ({ ...f, count: !records ? 0 : f.id === 'ALL' ? records.length : records.filter((r) => r.hospital === f.id).length }))

  const columns = [
    { key: 'hospital', label: 'Hospital', hideLabel: true, render: (r) => <HospitalName hospital={r.hospital} /> },
    { key: 'date', label: 'Visit date' },
    { key: 'diagnosis', label: 'Diagnosis' },
    {
      key: 'action',
      srLabel: 'Action',
      end: true,
      render: (r) => (
        <Button variant="secondary" size="sm" icon={Eye} onClick={() => setSelected(r)} data-record={r.id}>
          View details
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Medical records" subtitle={`All your visits from ${BOTH_HOSPITALS} in one place.`} />

      {error ? (
        <ErrorState title="Your records could not be loaded" message={error.message} onRetry={reload} />
      ) : loading || !records ? (
        <Loading label="Loading your records…" />
      ) : (
        <>
          <div className="grid gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <FilterChips options={options} value={filter} onChange={setFilter} label="Filter by hospital" />
              <label htmlFor="record-search" className="flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-line bg-card px-3.5 text-muted focus-within:border-mustard sm:w-[300px]">
                <Search className="size-5 flex-none" strokeWidth={1.9} aria-hidden />
                <span className="sr-only">Search records</span>
                <input
                  id="record-search"
                  type="search"
                  autoComplete="off"
                  placeholder="Search diagnosis, medicine or test"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="min-h-11 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
                />
              </label>
            </div>
            <p role="status" className="text-muted" id="records-count">
              {`Showing ${rows.length} ${rows.length === 1 ? 'record' : 'records'} from ${filter === 'ALL' ? '2 hospitals' : HOSPITALS[filter].name}`}
              {text && ` matching “${query.trim()}”`}
            </p>
          </div>
          <Card className="overflow-hidden">
            {rows.length > 0 ? (
              <DataTable columns={columns} rows={rows} caption="Medical records" />
            ) : (
              <div className="grid justify-items-center gap-2 px-4 py-8 text-center text-muted" id="records-empty">
                <p>No records match your search. Try another word or choose All hospitals.</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setQuery('')
                    setFilter('ALL')
                  }}
                >
                  Clear search and filter
                </Button>
              </div>
            )}
          </Card>
          <p className="text-[13px] text-muted">Hospital names are used for illustration only. All patients, doctors, prescriptions and results are fictional.</p>
        </>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.diagnosis}
        subtitle={selected && `${HOSPITALS[selected.hospital].name} · ${selected.date} · ${selected.doctor}`}
      >
        {selected && (
          <>
            <div>
              <p className="mb-2 text-[13px] font-semibold text-muted">Prescription</p>
              <div className="grid gap-2">
                {selected.prescriptions.map((p) => (
                  <div key={p.name} className="flex items-center gap-3 rounded-xl bg-soft px-3.5 py-3">
                    <Pill className="size-5 flex-none text-brand" aria-hidden />
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-[13px] text-muted">{p.dose}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-semibold text-muted">Laboratory results</p>
              <table className="w-full border-collapse text-[15px]">
                <tbody>
                  {selected.labs.map((l) => (
                    <tr key={l.test} className="border-b border-line last:border-0">
                      <td className="py-2.5">{l.test}</td>
                      <td className="py-2.5 pr-3 text-right font-semibold">{l.result}</td>
                      <td className="w-px py-2.5 text-right">
                        <Badge tone={l.tone}>{l.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Modal>
    </>
  )
}
