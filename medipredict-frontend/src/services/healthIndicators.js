// ---------------------------------------------------------------------------
// Turns a patient's merged history (both hospitals) into health indicators:
// the latest reading of each test, dashboard vitals, 6-month trends, and the
// indicator list that is sent to the prediction service.
// Reference bands are simplified adult ranges for a teaching project only.
// ---------------------------------------------------------------------------
import { HOSPITALS } from '../data/hospitals'
import { formatDate } from './mergeRecords'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// ----- plain-language bands: [label, badge tone] -----
export const bands = {
  bloodPressure: (systolic) => (systolic >= 140 ? ['High', 'bad'] : systolic >= 130 ? ['Raised', 'bad'] : systolic >= 120 ? ['Elevated', 'warn'] : ['Normal', 'ok']),
  glucose: (v) => (v >= 126 ? ['Diabetes range', 'bad'] : v >= 100 ? ['Borderline', 'warn'] : ['Normal', 'ok']),
  hba1c: (v) => (v >= 6.5 ? ['Diabetes range', 'bad'] : v >= 5.7 ? ['Prediabetes range', 'warn'] : ['Normal', 'ok']),
  totalCholesterol: (v) => (v >= 240 ? ['High', 'bad'] : v >= 200 ? ['Borderline high', 'warn'] : ['Desirable', 'ok']),
  ldl: (v) => (v >= 160 ? ['High', 'bad'] : v >= 130 ? ['Borderline high', 'warn'] : v >= 100 ? ['Near optimal', 'ok'] : ['Optimal', 'ok']),
  hdl: (v) => (v < 40 ? ['Low', 'warn'] : v >= 60 ? ['Protective', 'ok'] : ['Normal', 'ok']),
  egfr: (v) => (v < 60 ? ['Reduced', 'bad'] : v < 90 ? ['Mildly reduced', 'warn'] : ['Normal range', 'ok']),
  creatinine: (v) => (v > 1.3 ? ['Raised', 'bad'] : v > 1.1 ? ['Borderline', 'warn'] : ['Normal', 'ok']),
  bmi: (v) => (v >= 30 ? ['Obese range', 'bad'] : v >= 25 ? ['Overweight range', 'warn'] : ['Healthy range', 'ok']),
}

export const bmiOf = (patient) => Math.round((patient.weightKg / (patient.heightCm / 100) ** 2) * 10) / 10

/** Every reading of one test from both hospitals, oldest first: [{ isoDate, value, hospital }] */
export function readings(history, test) {
  const found = new Map()
  for (const r of history.records) {
    for (const l of r.labs) if (l.test === test) found.set(`${r.isoDate}|${r.hospital}`, l.value)
  }
  for (const o of history.observations) {
    const key = `${o.isoDate}|${o.hospital}`
    if (o.test === test && !found.has(key)) found.set(key, o.value)
  }
  return [...found]
    .map(([key, value]) => {
      const [isoDate, hospital] = key.split('|')
      return { isoDate, value, hospital }
    })
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate))
}

export const latest = (history, test) => readings(history, test).at(-1) ?? null

const sourceOf = (r) => `${HOSPITALS[r.hospital].name} · ${formatDate(r.isoDate)}`

// ----- the indicators sent to the prediction service (same names a Flask API would use) -----
export function buildIndicators(history) {
  const p = history.patient
  const num = (test) => {
    const r = latest(history, test)
    return r ? Number(r.value) : null
  }
  const bp = latest(history, 'Blood pressure')
  const [systolic, diastolic] = bp ? bp.value.split('/').map(Number) : [null, null]
  return {
    age: p.age,
    sex: p.sex,
    bmi: bmiOf(p),
    smoking: p.smoking, // never | former | current
    familyHistoryDiabetes: p.familyHistoryDiabetes,
    systolic,
    diastolic,
    fastingGlucose: num('Fasting glucose'),
    hba1c: num('HbA1c'),
    totalCholesterol: num('Total cholesterol'),
    ldl: num('LDL cholesterol'),
    hdl: num('HDL cholesterol'),
    egfr: num('eGFR'),
    creatinine: num('Creatinine'),
  }
}

// ----- "Health indicators used" table for the doctor's Risk Assessment tab -----
export function indicatorTable(history) {
  const rows = []
  const tests = [
    ['Blood pressure', 'Blood pressure', 'mmHg', (v) => bands.bloodPressure(Number(v.split('/')[0]))],
    ['Fasting glucose', 'Fasting glucose', 'mg/dL', (v) => bands.glucose(Number(v))],
    ['HbA1c', 'HbA1c', '%', (v) => bands.hba1c(Number(v))],
    ['Total cholesterol', 'Total cholesterol', 'mg/dL', (v) => bands.totalCholesterol(Number(v))],
    ['LDL cholesterol', 'LDL cholesterol', 'mg/dL', (v) => bands.ldl(Number(v))],
    ['HDL cholesterol', 'HDL cholesterol', 'mg/dL', (v) => bands.hdl(Number(v))],
    ['eGFR (kidney filtering)', 'eGFR', 'mL/min', (v) => bands.egfr(Number(v))],
    ['Creatinine', 'Creatinine', 'mg/dL', (v) => bands.creatinine(Number(v))],
  ]
  for (const [label, test, unit, band] of tests) {
    const r = latest(history, test)
    if (!r) {
      rows.push({ label, value: 'Not recorded', status: { label: 'Missing', tone: 'neutral' }, source: 'Neither hospital' })
      continue
    }
    const [status, tone] = band(r.value)
    rows.push({ label, value: `${r.value} ${unit}`, status: { label: status, tone }, source: sourceOf(r) })
  }
  const p = history.patient
  const bmi = bmiOf(p)
  const [bmiStatus, bmiTone] = bands.bmi(bmi)
  rows.push({ label: 'BMI', value: String(bmi), status: { label: bmiStatus, tone: bmiTone }, source: 'Patient profile' })
  rows.push({
    label: 'Smoking',
    value: { former: 'Former smoker', current: 'Current smoker' }[p.smoking] ?? 'Never smoked',
    status: p.smoking === 'never' ? { label: 'No added risk', tone: 'ok' } : { label: 'Risk factor', tone: p.smoking === 'current' ? 'bad' : 'warn' },
    source: 'Patient profile',
  })
  rows.push({
    label: 'Family history of diabetes',
    value: p.familyHistoryDiabetes ? 'Yes' : 'No',
    status: p.familyHistoryDiabetes ? { label: 'Risk factor', tone: 'warn' } : { label: 'No added risk', tone: 'ok' },
    source: 'Patient profile',
  })
  return rows
}

// ----- patient dashboard: latest blood pressure, glucose and cholesterol -----
export function vitals(history) {
  const configs = [
    ['bp', 'Blood pressure', 'mmHg', 'Blood pressure', (v) => bands.bloodPressure(Number(v.split('/')[0]))],
    ['glucose', 'Blood glucose', 'mg/dL fasting', 'Fasting glucose', (v) => bands.glucose(Number(v))],
    ['chol', 'Total cholesterol', 'mg/dL', 'Total cholesterol', (v) => bands.totalCholesterol(Number(v))],
  ]
  const days = (a, b) => (new Date(b) - new Date(a)) / 86_400_000
  return configs.flatMap(([key, label, unit, test, band]) => {
    const rows = readings(history, test)
    if (!rows.length) return []
    const last = rows.at(-1)
    const [status, tone] = band(last.value)
    // Change since the first reading in the last six months.
    const window = rows.filter((r) => days(r.isoDate, last.isoDate) <= 183)
    let change = 'Latest reading'
    if (window.length > 1) {
      const first = window[0]
      const since = MONTHS_LONG[Number(first.isoDate.slice(5, 7)) - 1]
      if (key === 'bp') {
        const [s0, d0] = first.value.split('/').map(Number)
        const [s, d] = last.value.split('/').map(Number)
        change = `${s0 - s >= 0 ? 'Down' : 'Up'} ${Math.abs(s0 - s)}/${Math.abs(d0 - d)} since ${since}`
      } else {
        const diff = Math.round(Number(first.value) - Number(last.value))
        change = `${diff >= 0 ? 'Down' : 'Up'} ${Math.abs(diff)} since ${since}`
      }
    }
    // A non-breaking space keeps the date on one line.
    return [{ key, label, value: last.value, unit, status, tone, change, source: `${HOSPITALS[last.hospital].name} · ${formatDate(last.isoDate).replaceAll(' ', ' ')}` }]
  })
}

// ----- patient dashboard: one reading per month for the last six months -----
export function trends(history) {
  const bp = readings(history, 'Blood pressure')
  if (!bp.length) return null
  let [y, m] = bp.at(-1).isoDate.split('-').map(Number)
  const year = y
  const months = []
  for (let i = 0; i < 6; i++) {
    months.unshift([y, m])
    m > 1 ? (m -= 1) : ((m = 12), (y -= 1))
  }
  const perMonth = (test) => {
    const rows = readings(history, test)
    return months.map(([yy, mm]) => {
      const inMonth = rows.filter((r) => Number(r.isoDate.slice(0, 4)) === yy && Number(r.isoDate.slice(5, 7)) === mm)
      const r = inMonth.at(-1)
      return r ? { value: r.value, hospital: HOSPITALS[r.hospital].name, date: formatDate(r.isoDate) } : null
    })
  }
  const bpRows = perMonth('Blood pressure')
  const glucoseRows = perMonth('Fasting glucose')
  const cholRows = perMonth('Total cholesterol')
  // One row per month, the shape Recharts expects.
  const points = months.map(([, mm], i) => ({
    month: MONTHS[mm - 1],
    systolic: bpRows[i] ? Number(bpRows[i].value.split('/')[0]) : null,
    diastolic: bpRows[i] ? Number(bpRows[i].value.split('/')[1]) : null,
    glucose: glucoseRows[i] ? Math.round(Number(glucoseRows[i].value)) : null,
    cholesterol: cholRows[i] ? Math.round(Number(cholRows[i].value)) : null,
    bpSource: bpRows[i] && `${bpRows[i].hospital} · ${bpRows[i].date}`,
    glucoseSource: glucoseRows[i] && `${glucoseRows[i].hospital} · ${glucoseRows[i].date}`,
    cholesterolSource: cholRows[i] && `${cholRows[i].hospital} · ${cholRows[i].date}`,
  }))
  return { year, firstMonth: MONTHS_LONG[months[0][1] - 1], lastMonth: MONTHS_LONG[months.at(-1)[1] - 1], points }
}
