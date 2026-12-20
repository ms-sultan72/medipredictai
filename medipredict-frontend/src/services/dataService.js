// ---------------------------------------------------------------------------
// DATA SERVICE — every screen gets its records from these functions.
// For now they read the fictional JSON files in src/data (merged by patient ID
// in mergeRecords.js). They are async on purpose, like real API calls, so the
// screens already handle loading and error states.
// ---------------------------------------------------------------------------
import registry from '../data/registry.json'
import { HOSPITALS } from '../data/hospitals'
import { DEMO_DELAY_MS } from './config'
import { bmiOf, indicatorTable, trends, vitals } from './healthIndicators'
import { HISTORIES, UNLINKED_RECORDS } from './mergeRecords'
import { getRiskAssessment, topRisk } from './predictionService'

const wait = (ms = DEMO_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms))

function historyOf(patientId) {
  const history = HISTORIES[patientId]
  if (!history) throw new Error(`No patient found with ID ${patientId}.`)
  return history
}

// Records in the shape the tables and the details window use.
const toRecord = (r) => ({
  id: r.id,
  hospital: r.hospital,
  date: r.date,
  isoDate: r.isoDate,
  doctor: r.doctor,
  diagnosis: r.diagnosis,
  prescriptions: r.prescriptions,
  labs: r.labs.map(({ test, result, status, tone }) => ({ test, result, status, tone })),
})

// ----- patient portal -----
export async function getPatientDashboard(patientId) {
  await wait()
  const history = historyOf(patientId)
  return { vitals: vitals(history), trends: trends(history), recentRecords: history.records.slice(0, 4).map(toRecord) }
}

export async function getMedicalRecords(patientId) {
  await wait()
  return historyOf(patientId).records.map(toRecord)
}

// ----- doctor portal -----
// A doctor's assigned patients are those with at least one visit to that doctor.
function assignedPatients(doctorId) {
  return Object.values(HISTORIES).filter((h) => h.records.some((r) => r.doctorId === doctorId))
}

async function summary(history) {
  const p = history.patient
  let risk = null
  try {
    risk = topRisk((await getRiskAssessment(p.id)).predictions)
  } catch {
    risk = null // the list still works when the prediction service is down
  }
  return { id: p.id, name: p.name, initials: p.initials, age: p.age, sex: p.sex, lastVisit: history.records[0]?.date ?? '—', topRisk: risk }
}

export async function getDoctorOverview(doctorId) {
  await wait()
  const patients = assignedPatients(doctorId)
  const summaries = await Promise.all(patients.map(summary))
  const assessed = summaries.filter((s) => s.topRisk)
  const count = (level) => assessed.filter((s) => s.topRisk.level === level).length
  return {
    assignedPatients: patients.length,
    totalRecords: patients.reduce((n, h) => n + h.records.length, 0),
    // Highest risk per patient; null when no result could be produced.
    riskOverview: assessed.length ? { high: count('high'), moderate: count('moderate'), low: count('low'), assessed: assessed.length } : null,
  }
}

/** Search assigned patients by part of the name, or by ID (MP-1003, mp1003 or 1003). */
export async function searchPatients(doctorId, query) {
  const text = query.trim().toLowerCase()
  if (text.length < 2) return []
  await wait(150)
  const key = text.replace(/[^a-z0-9]/g, '')
  const matches = assignedPatients(doctorId).filter((h) => h.patient.name.toLowerCase().includes(text) || (key.length >= 2 && h.patient.id.toLowerCase().replace(/[^a-z0-9]/g, '').includes(key)))
  return Promise.all(matches.map(summary))
}

export async function getPatient(patientId) {
  await wait()
  const history = HISTORIES[patientId]
  if (!history) return null
  const p = history.patient
  return {
    id: p.id,
    name: p.name,
    initials: p.initials,
    age: p.age,
    sex: p.sex,
    bloodGroup: p.bloodGroup,
    bmi: bmiOf(p),
    lastVisit: history.records[0]?.date ?? '—',
    records: history.records.map(toRecord),
    indicators: indicatorTable(history),
  }
}

// ----- admin portal -----
export async function getAdminOverview() {
  await wait()
  return {
    totalPatients: registry.patients.length,
    totalDoctors: registry.doctors.length,
    totalHospitals: registry.hospitals.length,
    unlinkedRecords: UNLINKED_RECORDS,
  }
}

export async function getUsers() {
  await wait()
  const both = registry.hospitals.map((h) => h.name).join(' and ')
  const patients = registry.patients.map((p) => ({ id: p.id, name: p.name, initials: p.initials, role: 'Patient', detail: `${p.age} years · ${p.sex}`, email: p.email, hospital: both }))
  const doctors = registry.doctors.map((d) => ({ id: d.id, name: d.name, initials: d.initials, role: 'Doctor', detail: d.specialty, email: d.email, hospital: HOSPITALS[d.hospital].name }))
  return [...patients, ...doctors]
}

export async function getHospitals() {
  await wait()
  return registry.hospitals.map((h) => {
    const records = Object.values(HISTORIES).flatMap((hist) => hist.records.filter((r) => r.hospital === h.key))
    return {
      key: h.key,
      id: h.id,
      name: h.name,
      city: h.city,
      connection: h.connection, // simulated status
      lastSync: h.lastSync,
      tone: HOSPITALS[h.key].tone,
      records: records.length,
      patients: new Set(records.map((r) => r.patientId)).size,
      doctors: registry.doctors.filter((d) => d.hospital === h.key).length,
    }
  })
}
