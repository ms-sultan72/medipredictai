// ---------------------------------------------------------------------------
// PREDICTION SERVICE — the one file to change when the Flask backend is ready.
//
// What happens when a patient clicks "Analyze Health":
//   1. Retrieve the patient's COMBINED records (Al Shifa Hospital + PIMS,
//      linked by unique patient ID).
//   2. Build the health indicators (latest value of each test).
//   3. Send { patientId, indicators } to the prediction service:
//        • VITE_PREDICTION_API_URL empty → mockPredictionService.js (default)
//        • VITE_PREDICTION_API_URL set   → POST {url}/api/predict (Flask)
//   4. Return the results in one shape the screens understand.
//
// The Flask API contract is described in README.md ("Connecting the Flask backend").
// ---------------------------------------------------------------------------
import { HOSPITALS, HOSPITAL_ORDER } from '../data/hospitals'
import { DEMO_DELAY_MS, PREDICTION_API_URL, SIMULATE_PREDICTION_ERROR, USE_MOCK_PREDICTIONS } from './config'
import { buildIndicators } from './healthIndicators'
import { HISTORIES } from './mergeRecords'
import { levelFor, mockPredict } from './mockPredictionService'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const REQUEST_TIMEOUT_MS = 10_000

// An error whose message is safe to show on screen.
export class PredictionError extends Error {}

export const PREDICTION_MODE = USE_MOCK_PREDICTIONS ? 'mock' : 'api'

/** Run the risk assessment for one patient. */
export async function getRiskAssessment(patientId) {
  // Step 1 — combined medical information
  const history = HISTORIES[patientId]
  if (!history) throw new PredictionError(`No patient found with ID ${patientId}.`)
  if (history.records.length === 0) throw new PredictionError('No medical records were found for this patient, so no assessment can be made yet.')

  // Step 2 — health indicators
  const request = { patientId, indicators: buildIndicators(history) }

  // Step 3 — prediction service
  const predictions = USE_MOCK_PREDICTIONS ? await callMockService(request) : await callFlaskApi(request)

  // Step 4 — one result shape for the screens
  return {
    patientId,
    mode: PREDICTION_MODE,
    recordCount: history.records.length,
    sources: HOSPITAL_ORDER.map((key) => ({ key, name: HOSPITALS[key].name, records: history.records.filter((r) => r.hospital === key).length })),
    indicators: request.indicators,
    predictions,
    analysedAt: new Date(),
  }
}

async function callMockService(request) {
  await wait(DEMO_DELAY_MS)
  if (SIMULATE_PREDICTION_ERROR) {
    throw new PredictionError('The prediction service did not respond (simulated error). Please try again.')
  }
  return mockPredict(request).map((p) => ({ ...p, scoreText: p.score === null ? '—' : `${p.score}/100`, scoreLabel: 'Demonstration score' }))
}

async function callFlaskApi(request) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  let response
  try {
    response = await fetch(`${PREDICTION_API_URL}/api/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: controller.signal,
    })
  } catch {
    throw new PredictionError('Could not reach the prediction service. Check that the Flask server is running and try again.')
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new PredictionError(body?.error || `The prediction service returned an error (${response.status}). Please try again.`)
  }
  const body = await response.json().catch(() => null)
  if (!body || !Array.isArray(body.predictions)) throw new PredictionError('The prediction service sent a response the app could not read.')
  return body.predictions.map(normaliseApiPrediction)
}

const NAMES = { diabetes: 'Type 2 Diabetes', cardio: 'Cardiovascular Disease', kidney: 'Chronic Kidney Disease' }

// Accepts the Flask response format documented in README.md.
function normaliseApiPrediction(p) {
  const score = typeof p.score === 'number' ? Math.round(p.score) : null
  return {
    key: p.key,
    name: p.name ?? NAMES[p.key] ?? p.key,
    level: p.level ?? (score === null ? 'unknown' : levelFor(score)),
    score,
    scoreText: score === null ? '—' : `${score}%`,
    scoreLabel: 'Model-estimated risk',
    missing: p.missing ?? [],
    factors: (p.factors ?? []).map((f) => (typeof f === 'string' ? { text: f, effect: 'none', detail: '' } : f)),
    summary: p.explanation ?? p.summary ?? '',
  }
}

/** The most serious result: highest level first, then highest score. */
export function topRisk(predictions) {
  const rank = { high: 3, moderate: 2, low: 1, unknown: 0 }
  return predictions.reduce((best, p) => (rank[p.level] > rank[best.level] || (rank[p.level] === rank[best.level] && (p.score ?? 0) > (best.score ?? 0)) ? p : best))
}
