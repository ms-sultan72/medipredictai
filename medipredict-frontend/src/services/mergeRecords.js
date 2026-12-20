// ---------------------------------------------------------------------------
// Combines the two hospitals' records into ONE history per patient.
//
// The two (fictional) hospital exports use different formats, as real systems do:
//   • Al Shifa Hospital  – DD/MM/YYYY dates, short test codes (FBS, HBA1C…),
//                          word flags ("borderline"), patient linked by `patient_uid`
//   • PIMS               – ISO dates (2026-12-02), full test names, one-letter
//                          flags (N/B/E/H/L), patient linked by `mediPredictId`
//
// Step 1 converts both formats to one record shape.
// Step 2 links each record to its patient using the UNIQUE PATIENT ID
//        (MP-1001…). The hospital's own local ID (MRN) must also match the one in
//        the registry, otherwise the record is rejected, so one patient's data can
//        never end up in another patient's history.
// ---------------------------------------------------------------------------
import registry from '../data/registry.json'
import alShifa from '../data/alShifaHospital.json'
import pims from '../data/pims.json'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Al Shifa's short test codes → the shared test names used everywhere in the app.
const AL_SHIFA_TESTS = {
  FBS: 'Fasting glucose',
  HBA1C: 'HbA1c',
  TCHOL: 'Total cholesterol',
  LDL: 'LDL cholesterol',
  HDL: 'HDL cholesterol',
  EGFR: 'eGFR',
  SCR: 'Creatinine',
  BP: 'Blood pressure',
  HR: 'Heart rate',
  ECG: 'ECG',
  TSH: 'TSH',
  VITD: 'Vitamin D',
  UALB: 'Urine albumin',
  TROP: 'Troponin',
}
const AL_SHIFA_FLAGS = { normal: 'Normal', borderline: 'Borderline', elevated: 'Elevated', high: 'High', low: 'Low' }
const PIMS_FLAGS = { N: 'Normal', B: 'Borderline', E: 'Elevated', H: 'High', L: 'Low' }
// Status word → badge colour (green / amber / red).
const TONES = { Normal: 'ok', Borderline: 'warn', Elevated: 'warn', Low: 'warn', High: 'bad' }

/** "26/11/2026" → "2026-11-26" */
const fromDayMonthYear = (text) => {
  const [d, m, y] = text.split('/')
  return `${y}-${m}-${d}`
}

/** "2026-12-02" → "02 Dec 2026" */
export const formatDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`
}

const lab = (test, value, unit, status) => ({ test, value, unit, result: `${value} ${unit}`.trim(), status, tone: TONES[status] })

// ----- Step 1: one record shape for both hospitals -----
function normalisePims() {
  const records = pims.encounters.map((e) => ({
    id: e.encounterId,
    patientId: e.mediPredictId,
    localPatientId: e.mrn,
    hospital: 'PIMS',
    isoDate: e.date,
    doctorId: e.attendingPhysician,
    diagnosis: e.diagnosis,
    prescriptions: e.prescriptions.map((p) => ({ name: p.name, dose: p.dose })),
    labs: e.labs.map((l) => lab(l.test, l.value, l.unit, PIMS_FLAGS[l.flag])),
  }))
  const observations = []
  for (const v of pims.vitals) {
    const fields = [
      ['bloodPressure', 'Blood pressure'],
      ['fastingGlucose', 'Fasting glucose'],
      ['totalCholesterol', 'Total cholesterol'],
    ]
    for (const [field, test] of fields) {
      if (v[field] != null) observations.push({ patientId: v.mediPredictId, hospital: 'PIMS', isoDate: v.date, test, value: String(v[field]) })
    }
  }
  return { records, observations }
}

function normaliseAlShifa() {
  const records = alShifa.records.map((r) => ({
    id: r.record_no,
    patientId: r.patient_uid,
    localPatientId: r.hospital_mrn,
    hospital: 'ASH',
    isoDate: fromDayMonthYear(r.visit_date),
    doctorId: r.consultant,
    diagnosis: r.diagnosis,
    prescriptions: r.medications.map((m) => ({ name: m.drug, dose: m.instructions })),
    labs: r.investigations.map((i) => lab(AL_SHIFA_TESTS[i.code], i.result, i.unit, AL_SHIFA_FLAGS[i.flag])),
  }))
  const observations = alShifa.monitoring.map((m) => ({
    patientId: m.patient_uid,
    hospital: 'ASH',
    isoDate: fromDayMonthYear(m.date),
    test: AL_SHIFA_TESTS[m.type],
    value: m.result,
  }))
  return { records, observations }
}

// ----- Step 2: link every record to its patient by unique patient ID -----
export function mergeHospitalRecords(sources = [normaliseAlShifa(), normalisePims()]) {
  const doctors = Object.fromEntries(registry.doctors.map((d) => [d.id, d]))
  const histories = Object.fromEntries(registry.patients.map((p) => [p.id, { patient: p, records: [], observations: [] }]))
  const unlinked = []

  for (const { records, observations } of sources) {
    for (const r of records) {
      const history = histories[r.patientId]
      // Both IDs must match the registry, otherwise the record is not merged.
      if (!history || history.patient.localIds[r.hospital] !== r.localPatientId) {
        unlinked.push(r.id)
        continue
      }
      const doctor = doctors[r.doctorId]
      history.records.push({ ...r, date: formatDate(r.isoDate), doctor: doctor ? `${doctor.name}, ${doctor.specialty}` : 'Unknown doctor' })
    }
    for (const o of observations) histories[o.patientId]?.observations.push(o)
  }

  for (const h of Object.values(histories)) {
    h.records.sort((a, b) => b.isoDate.localeCompare(a.isoDate)) // newest first
    h.observations.sort((a, b) => a.isoDate.localeCompare(b.isoDate)) // oldest first (for charts)
  }
  return { histories, unlinked }
}

// The app merges once when it starts (the data is static JSON).
const merged = mergeHospitalRecords()
export const HISTORIES = merged.histories
export const UNLINKED_RECORDS = merged.unlinked
