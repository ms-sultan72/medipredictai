// Unit tests for the services (run with: npm test).
import { describe, expect, it } from 'vitest'
import { login, validateLogin } from '../authService'
import { getDoctorOverview, getMedicalRecords, searchPatients } from '../dataService'
import { buildIndicators } from '../healthIndicators'
import { HISTORIES, mergeHospitalRecords, UNLINKED_RECORDS } from '../mergeRecords'
import { mockPredict } from '../mockPredictionService'
import { getRiskAssessment, PREDICTION_MODE } from '../predictionService'

describe('merging records from both hospitals', () => {
  it('links every record to a patient by unique ID', () => {
    expect(UNLINKED_RECORDS).toEqual([])
    for (const history of Object.values(HISTORIES)) {
      const hospitals = new Set(history.records.map((r) => r.hospital))
      expect([...hospitals].sort()).toEqual(['ASH', 'PIMS'])
    }
  })

  it('rejects a record whose hospital ID does not match the registry', () => {
    const fake = { records: [{ id: 'FAKE-1', patientId: 'MP-1001', localPatientId: 'WRONG', hospital: 'PIMS', isoDate: '2026-01-01', labs: [], prescriptions: [] }], observations: [] }
    const { histories, unlinked } = mergeHospitalRecords([fake])
    expect(unlinked).toEqual(['FAKE-1'])
    expect(histories['MP-1001'].records).toHaveLength(0)
  })

  it('lists records newest first with both date formats converted', async () => {
    const records = await getMedicalRecords('MP-1001')
    expect(records[0].date).toBe('02 Dec 2026') // PIMS, ISO date
    expect(records[1].date).toBe('28 Nov 2026') // Al Shifa, DD/MM/YYYY
  })
})

describe('health indicators', () => {
  it('takes the latest value of each test across both hospitals', () => {
    const i = buildIndicators(HISTORIES['MP-1001'])
    expect(i.hba1c).toBe(6.1) // from Al Shifa Hospital
    expect(i.systolic).toBe(128) // from PIMS
    expect(i.bmi).toBe(28.4)
  })
})

describe('mock prediction service', () => {
  const levels = (id) => mockPredict({ patientId: id, indicators: buildIndicators(HISTORIES[id]) }).map((p) => p.level)

  it('gives different results for different patients', () => {
    expect(levels('MP-1001')).toEqual(['moderate', 'high', 'low'])
    expect(levels('MP-1002')).toEqual(['high', 'moderate', 'low'])
    expect(levels('MP-1003')).toEqual(['low', 'moderate', 'moderate'])
  })

  it('reports missing information instead of guessing', () => {
    const indicators = { ...buildIndicators(HISTORIES['MP-1001']), egfr: null, creatinine: null }
    const kidney = mockPredict({ patientId: 'MP-1001', indicators }).find((p) => p.key === 'kidney')
    expect(kidney.level).toBe('unknown')
    expect(kidney.score).toBeNull()
    expect(kidney.missing).toEqual(['eGFR or creatinine'])
  })

  it('is labelled as a demonstration', async () => {
    expect(PREDICTION_MODE).toBe('mock')
    const result = await getRiskAssessment('MP-1002')
    expect(result.predictions.every((p) => p.scoreLabel === 'Demonstration score')).toBe(true)
    expect(result.recordCount).toBe(4)
  })

  it('fails clearly for an unknown patient', async () => {
    await expect(getRiskAssessment('MP-0000')).rejects.toThrow('No patient found with ID MP-0000.')
  })
})

describe('doctor portal', () => {
  it('counts assigned patients and their highest risk', async () => {
    const overview = await getDoctorOverview('DR-2001')
    expect(overview.assignedPatients).toBe(3)
    expect(overview.riskOverview).toMatchObject({ high: 2, moderate: 1, low: 0 })
  })

  it('finds patients by name or ID', async () => {
    expect((await searchPatients('DR-2001', 'fatima')).map((p) => p.id)).toEqual(['MP-1002'])
    expect((await searchPatients('DR-2001', 'mp1003')).map((p) => p.id)).toEqual(['MP-1003'])
    expect(await searchPatients('DR-2001', 'a')).toEqual([])
  })
})

describe('demo authentication', () => {
  it('validates the form', () => {
    expect(validateLogin('', 'x')).toBe('Enter your email address.')
    expect(validateLogin('not-an-email', 'Patient@123')).toMatch(/valid email/)
    expect(validateLogin('ali.raza@medipredict.pk', '')).toBe('Enter your password.')
  })

  it('signs in with the right role and hides the password', async () => {
    const account = await login('patient', 'ali.raza@medipredict.pk', 'Patient@123')
    expect(account.id).toBe('MP-1001')
    expect(account.password).toBeUndefined()
  })

  it('rejects a wrong password or the wrong role', async () => {
    await expect(login('patient', 'ali.raza@medipredict.pk', 'wrong-pass')).rejects.toThrow(/Incorrect email or password/)
    await expect(login('doctor', 'ali.raza@medipredict.pk', 'Patient@123')).rejects.toThrow(/This is a Patient account/)
  })
})
