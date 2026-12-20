import { TriangleAlert } from 'lucide-react'
import { PREDICTION_MODE } from '../../services/predictionService'

// Shown next to every risk result. Patients are also told to talk to a doctor.
export default function Disclaimer({ forDoctor = false }) {
  const source =
    PREDICTION_MODE === 'mock'
      ? 'These results come from a mock prediction service (a simple points system), not from a trained machine-learning model.'
      : 'These results come from a Logistic Regression model applied to fictional records.'
  return (
    <div className="flex gap-2.5 rounded-xl bg-warn-bg px-3.5 py-3 text-sm leading-relaxed text-ink" id="disclaimer">
      <TriangleAlert className="mt-0.5 size-5 flex-none text-warn" strokeWidth={1.9} aria-hidden />
      <p>
        <b>For academic demonstration only.</b> {source} They are not medical diagnoses or clinically validated predictions of future disease
        {forDoctor ? '.' : ' — talk to a doctor about your health.'}
      </p>
    </div>
  )
}
