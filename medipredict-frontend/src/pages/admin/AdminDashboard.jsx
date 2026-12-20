import { useState } from 'react'
import { Building2, Eye, RefreshCw, Stethoscope, User, Users } from 'lucide-react'
import { getAdminOverview, getHospitals, getUsers } from '../../services/dataService'
import { useApi } from '../../hooks/useApi'
import { BOTH_HOSPITALS } from '../../data/hospitals'
import { greeting, longDate } from '../../utils/date'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import DataTable from '../../components/ui/DataTable'
import FilterChips from '../../components/ui/FilterChips'
import IconTile from '../../components/ui/IconTile'
import ErrorState from '../../components/ui/ErrorState'
import Loading from '../../components/ui/Loading'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Tabs, { TabPanel } from '../../components/ui/Tabs'

const TABS = [
  { id: 'users', label: 'Users', icon: Users },
  { id: 'hospitals', label: 'Hospitals', icon: Building2 },
]

const userColumns = [
  { key: 'id', label: 'User ID', hideLabel: true, render: (u) => <b className="font-semibold">{u.id}</b> },
  {
    key: 'name',
    label: 'Name',
    render: (u) => (
      <div className="flex items-center gap-3">
        <Avatar initials={u.initials} />
        <div>
          <p className="font-semibold">{u.name}</p>
          <p className="text-[13px] text-muted">{u.detail}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'role',
    label: 'Role',
    render: (u) => (
      <Badge tone={u.role === 'Doctor' ? 'doc' : 'info'} icon={u.role === 'Doctor' ? Stethoscope : User}>
        {u.role}
      </Badge>
    ),
  },
  { key: 'email', label: 'Email' },
  { key: 'hospital', label: 'Hospital' },
]

// Screen 6 — view-only administrator dashboard with Users and Hospitals tabs.
export default function AdminDashboard() {
  const overview = useApi(() => getAdminOverview(), [])
  const users = useApi(() => getUsers(), [])
  const hospitals = useApi(() => getHospitals(), [])
  const [tab, setTab] = useState('users')
  const [role, setRole] = useState('all')

  const list = users.data ?? []
  const shown = role === 'all' ? list : list.filter((u) => u.role === role)
  const roleOptions = [
    { id: 'all', label: 'All users', count: list.length },
    { id: 'Patient', label: 'Patients', count: list.filter((u) => u.role === 'Patient').length },
    { id: 'Doctor', label: 'Doctors', count: list.filter((u) => u.role === 'Doctor').length },
  ]
  const stats = overview.data

  return (
    <>
      <PageHeader title={`${greeting()}, Admin`} subtitle={`MediPredict system overview · ${longDate()}`}>
        <Badge tone="neutral" icon={Eye}>View only</Badge>
      </PageHeader>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-5" id="admin-totals">
        <StatCard icon={Users} label="Total patients" value={stats?.totalPatients ?? '–'} unit="patients">
          <p className="text-[13px] text-muted">Registered patient accounts</p>
        </StatCard>
        <StatCard icon={Stethoscope} label="Total doctors" value={stats?.totalDoctors ?? '–'} unit="doctors">
          <p className="text-[13px] text-muted">Cardiology and endocrinology</p>
        </StatCard>
        <StatCard icon={Building2} label="Total hospitals" value={stats?.totalHospitals ?? '–'} unit="hospitals">
          <p className="text-[13px] text-muted">{BOTH_HOSPITALS}</p>
        </StatCard>
      </div>

      <Tabs tabs={TABS} value={tab} onChange={setTab} label="Administrator sections" />

      {tab === 'users' ? (
        <TabPanel id="users">
          <Card className="overflow-hidden" aria-labelledby="users-title">
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 pb-4">
              <div>
                <h2 id="users-title" className="heading-2">Users</h2>
                <p className="text-[13px] text-muted">Fictional patients and doctors registered in MediPredict</p>
              </div>
              <FilterChips options={roleOptions} value={role} onChange={setRole} label="Filter by role" />
            </div>
            {users.error ? (
              <div className="p-4">
                <ErrorState title="Users could not be loaded" message={users.error.message} onRetry={users.reload} />
              </div>
            ) : users.loading ? (
              <Loading />
            ) : (
              <DataTable columns={userColumns} rows={shown} caption="Users" />
            )}
          </Card>
        </TabPanel>
      ) : (
        <TabPanel id="hospitals">
          {hospitals.error ? (
            <ErrorState title="Hospitals could not be loaded" message={hospitals.error.message} onRetry={hospitals.reload} />
          ) : hospitals.loading ? (
            <Loading />
          ) : (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-5">
              {hospitals.data.map((h) => (
                <Card as="article" key={h.key} className="grid content-start gap-4 p-[22px]" data-hospital={h.key}>
                  <div className="flex flex-wrap items-center gap-3.5">
                    <IconTile icon={Building2} tone={h.tone} size="lg" />
                    <div className="flex-[1_1_160px]">
                      <h3 className="text-lg font-semibold">{h.name}</h3>
                      <p className="text-[13px] text-muted">{h.id} · {h.city}</p>
                    </div>
                    {h.connection === 'connected' ? (
                      <Badge tone="ok" icon={null} leading={<LiveDot />}>Connected</Badge>
                    ) : (
                      <Badge tone="info" icon={null} leading={<RefreshCw className="size-3.5 animate-spin" aria-hidden />}>Syncing</Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      ['Records shared', h.records],
                      ['Patients', h.patients],
                      ['Doctors', h.doctors],
                    ].map(([label, value]) => (
                      <div key={label} className="grid gap-0.5 rounded-xl bg-page p-3">
                        <b className="text-2xl leading-tight">{value}</b>
                        <span className="text-[13px] text-muted">{label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3.5 gap-y-1.5 border-t border-line pt-3.5 text-sm text-muted">
                    <span>Last sync: {h.lastSync}</span>
                    <span>Simulated connection</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
          <p className="text-[13px] text-muted">Connection status is simulated: MediPredict has no real link to these hospitals, and their names are used for illustration only.</p>
        </TabPanel>
      )}

      <p className="text-[13px] text-muted">This portal is view-only. All users and records are fictional.</p>
    </>
  )
}

function LiveDot() {
  return (
    <span className="relative flex size-2" aria-hidden>
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#16A34A] opacity-70" />
      <span className="relative inline-flex size-2 rounded-full bg-[#16A34A]" />
    </span>
  )
}
