// ---------------------------------------------------------------------------
// MOCK prediction service — DEMONSTRATION ONLY.
//
// No machine-learning model runs here. Until the Flask + scikit-learn
// Logistic Regression API is ready, this file gives patient-specific
// demonstration results with a simple, transparent points system:
//
//   score = 5 base points + points for each reading outside a healthy range
//   level = low (under 30) · moderate (30–59) · high (60 and over)
//
// It receives exactly the same request the Flask API will receive
// ({ patientId, indicators }) and returns the same shape of result, so the
// dashboard does not change when the real API replaces it.
// ---------------------------------------------------------------------------
import { bands } from './healthIndicators'

const BASE_POINTS = 5

// Readable label for each indicator, e.g. "HbA1c 6.1 % (prediabetes range)".
const label = {
  age: (i) => `Age ${i.age}`,
  sex: (i) => `${i.sex} sex`,
  bmi: (i) => `BMI ${i.bmi.toFixed(1)} (${bands.bmi(i.bmi)[0].toLowerCase()})`,
  smoking: (i) => ({ former: 'Former smoker', current: 'Current smoker' })[i.smoking] ?? 'Never smoked',
  familyHistoryDiabetes: (i) => (i.familyHistoryDiabetes ? 'Family history of diabetes' : 'No family history of diabetes'),
  bloodPressure: (i) => `Blood pressure ${i.systolic}/${i.diastolic} mmHg (${bands.bloodPressure(i.systolic)[0].toLowerCase()})`,
  fastingGlucose: (i) => `Fasting glucose ${i.fastingGlucose} mg/dL (${bands.glucose(i.fastingGlucose)[0].toLowerCase()})`,
  hba1c: (i) => `HbA1c ${i.hba1c.toFixed(1)} % (${bands.hba1c(i.hba1c)[0].toLowerCase()})`,
  totalCholesterol: (i) => `Total cholesterol ${i.totalCholesterol} mg/dL (${bands.totalCholesterol(i.totalCholesterol)[0].toLowerCase()})`,
  ldl: (i) => `LDL cholesterol ${i.ldl} mg/dL (${bands.ldl(i.ldl)[0].toLowerCase()})`,
  hdl: (i) => `HDL cholesterol ${i.hdl} mg/dL (${bands.hdl(i.hdl)[0].toLowerCase()})`,
  egfr: (i) => `eGFR ${i.egfr} mL/min (${bands.egfr(i.egfr)[0].toLowerCase()})`,
  creatinine: (i) => `Creatinine ${i.creatinine.toFixed(1)} mg/dL (${bands.creatinine(i.creatinine)[0].toLowerCase()})`,
}

// One beginner-friendly sentence about what each indicator means.
const meaning = {
  age: 'The chance of this condition naturally rises with age.',
  sex: 'Men tend to develop heart disease earlier than women.',
  bmi: 'BMI compares body weight with height.',
  smoking: 'Smoking, even in the past, can affect the heart and blood vessels.',
  familyHistoryDiabetes: 'Diabetes in close relatives raises the chance of getting it.',
  bloodPressure: 'Blood pressure is how hard blood pushes against the artery walls.',
  fastingGlucose: 'Fasting glucose is the blood sugar level after not eating overnight.',
  hba1c: 'HbA1c shows the average blood sugar over the past three months.',
  totalCholesterol: 'Cholesterol is a fat in the blood; too much can narrow blood vessels.',
  ldl: 'LDL is the “bad” cholesterol that can build up inside blood vessels.',
  hdl: 'HDL is the “good” cholesterol; a low level gives less protection.',
  egfr: 'eGFR shows how well the kidneys filter the blood; lower means weaker filtering.',
  creatinine: 'Creatinine is a waste product the kidneys remove; a higher level can mean they are working less well.',
}

const has = (v) => v !== null && v !== undefined

// Each rule: which indicator it reads, and how many points a reading adds.
const DISEASES = [
  {
    key: 'diabetes',
    name: 'Type 2 Diabetes',
    condition: 'type 2 diabetes',
    // At least one test from each group is needed for an assessment.
    requires: [['hba1c', 'fastingGlucose']],
    missingText: { hba1c: 'HbA1c', fastingGlucose: 'fasting glucose' },
    rules: [
      { id: 'hba1c', applies: (i) => has(i.hba1c), points: (i) => (i.hba1c >= 6.5 ? 50 : i.hba1c >= 5.7 ? 25 : 0) },
      { id: 'fastingGlucose', applies: (i) => has(i.fastingGlucose), points: (i) => (i.fastingGlucose >= 126 ? 20 : i.fastingGlucose >= 100 ? 10 : 0) },
      { id: 'bmi', applies: (i) => has(i.bmi), points: (i) => (i.bmi >= 30 ? 10 : i.bmi >= 25 ? 5 : 0) },
      { id: 'familyHistoryDiabetes', applies: () => true, points: (i) => (i.familyHistoryDiabetes ? 10 : 0) },
      { id: 'age', applies: () => true, points: (i) => (i.age >= 45 ? 5 : 0) },
    ],
  },
  {
    key: 'cardio',
    name: 'Cardiovascular Disease',
    condition: 'heart and blood vessel disease',
    requires: [['systolic'], ['ldl', 'totalCholesterol']],
    missingText: { systolic: 'blood pressure', ldl: 'LDL cholesterol', totalCholesterol: 'total cholesterol' },
    rules: [
      { id: 'age', applies: () => true, points: (i) => (i.age >= 55 ? 15 : i.age >= 45 ? 10 : 0) },
      { id: 'sex', applies: () => true, points: (i) => (i.sex === 'Male' ? 5 : 0) },
      { id: 'bloodPressure', applies: (i) => has(i.systolic), points: (i) => (i.systolic >= 140 ? 20 : i.systolic >= 130 ? 15 : i.systolic >= 120 ? 5 : 0) },
      { id: 'ldl', applies: (i) => has(i.ldl), points: (i) => (i.ldl >= 160 ? 20 : i.ldl >= 130 ? 15 : 0) },
      // Total cholesterol is only used when LDL was not measured.
      { id: 'totalCholesterol', applies: (i) => !has(i.ldl) && has(i.totalCholesterol), points: (i) => (i.totalCholesterol >= 240 ? 15 : i.totalCholesterol >= 200 ? 10 : 0) },
      { id: 'hdl', applies: (i) => has(i.hdl), points: (i) => (i.hdl < 40 ? 10 : 0) },
      { id: 'smoking', applies: () => true, points: (i) => (i.smoking === 'current' ? 20 : i.smoking === 'former' ? 15 : 0) },
      { id: 'hba1c', applies: (i) => has(i.hba1c), points: (i) => (i.hba1c >= 6.5 ? 10 : i.hba1c >= 5.7 ? 5 : 0) },
    ],
  },
  {
    key: 'kidney',
    name: 'Chronic Kidney Disease',
    condition: 'chronic kidney disease',
    requires: [['egfr', 'creatinine']],
    missingText: { egfr: 'eGFR', creatinine: 'creatinine' },
    rules: [
      { id: 'egfr', applies: (i) => has(i.egfr), points: (i) => (i.egfr < 60 ? 40 : i.egfr < 90 ? 20 : 0) },
      { id: 'creatinine', applies: (i) => has(i.creatinine), points: (i) => (i.creatinine > 1.3 ? 20 : i.creatinine > 1.1 ? 10 : 0) },
      { id: 'age', applies: () => true, points: (i) => (i.age >= 60 ? 10 : 0) },
      { id: 'bloodPressure', applies: (i) => has(i.systolic), points: (i) => (i.systolic >= 140 ? 10 : i.systolic >= 130 ? 5 : 0) },
      { id: 'hba1c', applies: (i) => has(i.hba1c), points: (i) => (i.hba1c >= 6.5 ? 10 : 0) },
    ],
  },
]

export const levelFor = (score) => (score >= 60 ? 'high' : score >= 30 ? 'moderate' : 'low')

function assess(disease, indicators) {
  // Missing information: say which tests are needed instead of guessing.
  const missingGroups = disease.requires.filter((group) => group.every((id) => !has(indicators[id])))
  if (missingGroups.length) {
    const needed = missingGroups.map((group) => group.map((id) => disease.missingText[id]).join(' or '))
    return {
      key: disease.key,
      name: disease.name,
      level: 'unknown',
      score: null,
      missing: needed,
      factors: [],
      summary: `Not enough information to assess ${disease.condition}. The combined records need ${needed.join(' and ')} from either hospital.`,
    }
  }

  const factors = disease.rules
    .filter((rule) => rule.applies(indicators))
    .map((rule, order) => ({ id: rule.id, order, points: rule.points(indicators) }))
  const score = Math.min(95, BASE_POINTS + factors.reduce((sum, f) => sum + f.points, 0))
  const level = levelFor(score)

  // Show the three readings that added the most points.
  const top = [...factors].sort((a, b) => b.points - a.points || a.order - b.order).slice(0, 3)
  const biggest = top[0]?.points > 0 ? top[0] : null
  const summary =
    `This demonstration rates the risk of ${disease.condition} as ${level} (${score} out of 100 points). ` +
    (biggest ? `The biggest factor is: ${label[biggest.id](indicators)}. ${meaning[biggest.id]}` : 'The readings it checked are within healthy ranges.')

  return {
    key: disease.key,
    name: disease.name,
    level,
    score,
    missing: [],
    factors: top.map((f) => ({
      text: label[f.id](indicators),
      effect: f.points > 0 ? 'raises' : 'none',
      detail: f.points > 0 ? `adds ${f.points} points` : 'no added points',
    })),
    summary,
  }
}

/**
 * Demonstration prediction for one patient.
 * @param {{ patientId: string, indicators: object }} request
 */
export function mockPredict(request) {
  return DISEASES.map((disease) => assess(disease, request.indicators))
}
