import { useEffect, useRef, useState } from 'react'
import { Brain, Check, RotateCw, X, Zap } from 'lucide-react'
import { getRiskAssessment, PREDICTION_MODE } from '../../services/predictionService'
import { shortTime } from '../../utils/date'
import { BOTH_HOSPITALS } from '../../data/hospitals'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Disclaimer from '../ui/Disclaimer'
import PredictionLabel from '../ui/PredictionLabel'
import RiskCard from '../ui/RiskCard'

const IDLE_TEXT = 'Analyze your combined medical records to identify potential health risks.'

// The four analysis states shown while the prediction service runs.
const STEPS = [
  { title: `Retrieving medical records from ${BOTH_HOSPITALS}`, done: (r) => `${r.recordCount} records found and linked by patient ID ${r.patientId}` },
  { title: 'Analyzing patient health indicators', done: () => 'Latest blood pressure, blood sugar, cholesterol, kidney function and BMI' },
  {
    title: 'Generating disease risk assessment',
    done: () => (PREDICTION_MODE === 'mock' ? 'Mock prediction service (demonstration points system)' : 'Logistic Regression models from the Flask API'),
  },
  { title: 'Displaying assessment results', done: () => 'Done' },
]

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Patient dashboard card: idle → 4 analysis steps with a loading indicator →
// three result cards, or an error message with Try again.
export default function AIAssessmentCard({ patientId }) {
  const [state, setState] = useState({ status: 'idle' }) // idle | running | done | error
  const runId = useRef(0)

  useEffect(() => () => void (runId.current += 1), []) // stop a running analysis when leaving the page

  async function analyze() {
    const id = (runId.current += 1)
    const pause = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 750
    setState({ status: 'running', step: 0 })
    try {
      // Step 1 finishes once the prediction service has answered.
      const [result] = await Promise.all([getRiskAssessment(patientId), wait(pause)])
      for (let step = 1; step <= STEPS.length; step++) {
        if (runId.current !== id) return
        setState({ status: step < STEPS.length ? 'running' : 'done', step, result })
        if (step < STEPS.length) await wait(pause)
      }
    } catch (error) {
      if (runId.current === id) setState({ status: 'error', message: error.message })
    }
  }

  function hide() {
    runId.current += 1
    setState({ status: 'idle' })
  }

  const { status, step, result } = state
  const subtitle =
    status === 'running'
      ? `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].title}…`
      : status === 'done'
        ? `Based on ${result.recordCount} records from 2 hospitals, linked by patient ID ${result.patientId} · analysed ${shortTime(result.analysedAt)}`
        : status === 'error'
          ? 'The assessment could not be completed.'
          : IDLE_TEXT

  return (
    <Card accent className="grid gap-[18px] p-[22px]" aria-labelledby="ai-title" id="ai-assessment">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-14 flex-none place-items-center rounded-[14px] bg-navy text-mustard-bright shadow-[inset_0_0_0_1px_rgb(226_179_60/0.45)]">
          <Brain className="size-7" strokeWidth={1.8} aria-hidden />
        </span>
        <div className="grid flex-[1_1_300px] gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 id="ai-title" className="heading-2">AI-Powered Health Risk Assessment</h2>
            <PredictionLabel />
          </div>
          <p className="text-muted" role="status" id="ai-status">
            {subtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {status === 'done' && (
            <Button variant="ghost" size="sm" icon={X} onClick={hide}>
              Hide results
            </Button>
          )}
          <Button icon={status === 'error' ? RotateCw : Zap} onClick={analyze} disabled={status === 'running'} id="analyze-button">
            {status === 'running' ? 'Analyzing…' : status === 'done' ? 'Analyze again' : status === 'error' ? 'Try again' : 'Analyze Health'}
          </Button>
        </div>
      </div>

      {status === 'running' && (
        <>
          <ol className="grid gap-1" aria-label="Analysis progress" id="analysis-steps">
            {STEPS.map((s, i) => {
              const st = i < step ? 'done' : i === step ? 'active' : 'pending'
              return (
                <li
                  key={s.title}
                  data-state={st}
                  aria-current={st === 'active' ? 'step' : undefined}
                  className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${st === 'active' ? 'bg-soft' : ''} ${st === 'pending' ? 'text-muted' : ''}`}
                >
                  <span
                    aria-hidden
                    className={`mt-px grid size-6 flex-none place-items-center rounded-full border-2 ${
                      st === 'done' ? 'border-ok-bg bg-ok-bg text-ok' : st === 'active' ? 'animate-spin border-brand border-t-transparent' : 'border-line'
                    }`}
                  >
                    {st === 'done' && <Check className="size-3.5" strokeWidth={2.6} />}
                  </span>
                  <div>
                    <b className="font-semibold">{s.title}</b>
                    <small className="mt-0.5 block text-[13px] text-muted">{st === 'done' ? s.done(result) : st === 'active' ? 'In progress…' : ''}</small>
                  </div>
                </li>
              )
            })}
          </ol>
          <div className="h-2 overflow-hidden rounded-full bg-page" role="progressbar" aria-label="Analysis progress" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step}>
            <span className="block h-full rounded-full bg-brand transition-[width] duration-500 ease-out" style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </div>
        </>
      )}

      {status === 'error' && (
        <p role="alert" id="analysis-error" className="rounded-xl bg-bad-bg px-3.5 py-3 text-sm text-ink">
          {state.message}
        </p>
      )}

      {status === 'done' && (
        <div className="grid gap-4" id="risk-results">
          <Disclaimer />
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
            {result.predictions.map((r) => (
              <RiskCard key={r.key} risk={r} />
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
