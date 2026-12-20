import { Building2, Shield, Zap } from 'lucide-react'
import Logo from '../ui/Logo'

const ECG = 'M0 40 H110 L122 32 L134 40 H160 L170 52 L184 6 L198 72 L210 40 H260 L276 30 L292 40 H380 L392 32 L404 40 H430 L440 52 L454 6 L468 72 L480 40 H530 L546 30 L562 40 H600'

// A repeating wave across a 2400-unit-wide strip; it loops seamlessly when shifted by half.
function wave(base, amplitude, period) {
  let d = `M0 ${base}`
  for (let x = 0; x < 2400; x += period) {
    d += ` C${x + period / 4} ${base - amplitude} ${x + (3 * period) / 4} ${base + amplitude} ${x + period} ${base}`
  }
  return d
}
const WAVE_1 = wave(110, 48, 600)
const WAVE_2 = wave(140, 26, 400)

const FEATURES = [
  { icon: Building2, text: 'Records from Al Shifa Hospital and Pakistan Institute of Medical Sciences (PIMS)' },
  { icon: Zap, text: 'AI risk assessment for three conditions' },
  { icon: Shield, text: 'Separate views for patients, doctors and admins' },
]

// Navy left half of the sign-in page with the animated heartbeat and waves.
export default function BrandPanel() {
  return (
    <div className="relative flex flex-col justify-between gap-5 overflow-hidden bg-navy px-6 pt-8 pb-[70px] text-[#DCE8F3] sm:px-10 lg:gap-10 lg:p-16 lg:pb-[150px]">
      <div className="relative z-10">
        <Logo onDark />
      </div>

      <div className="relative z-10">
        <h1 className="mb-[18px] max-w-[15ch] text-[clamp(30px,3.4vw,44px)] leading-[1.08] font-bold tracking-tight text-mustard-bright">
          Your records from every hospital, in one place.
        </h1>
        <p className="max-w-[46ch] text-[#B9CCDE]">
          MediPredict brings visits, prescriptions and lab results together and shows a simulated check of future disease risk.
        </p>

        <svg viewBox="0 0 600 80" preserveAspectRatio="none" className="mt-6 block h-16 w-full max-w-[460px]" aria-hidden>
          <path d={ECG} fill="none" stroke="rgb(179 207 229 / 0.22)" strokeWidth="2" />
          <path
            d={ECG}
            pathLength="1000"
            fill="none"
            stroke="#E2B33C"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="150 1000"
            strokeDashoffset="1150"
            className="animate-trace"
          />
        </svg>

        <ul className="mt-8 hidden gap-3.5 lg:grid">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span className="grid size-10 flex-none place-items-center rounded-xl bg-sky/10 text-sky shadow-[inset_0_0_0_1px_rgb(226_179_60/0.5)]">
                <Icon className="size-5" strokeWidth={1.9} aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative z-10 hidden text-[13px] text-[#B9CCDE] lg:block">
        University software engineering project · hospital names are for illustration; all people and records are fictional
      </p>

      <svg viewBox="0 0 2400 200" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 h-20 w-[200%] animate-drift lg:h-[190px]" aria-hidden>
        <path d={`${WAVE_1} V200 H0Z`} fill="#1A3D63" opacity="0.75" />
        <path d={WAVE_1} fill="none" stroke="#E2B33C" strokeWidth="1.5" opacity="0.45" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox="0 0 2400 200" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 h-14 w-[200%] animate-drift-fast lg:h-[130px]" aria-hidden>
        <path d={`${WAVE_2} V200 H0Z`} fill="#4A7FA7" opacity="0.3" />
      </svg>
    </div>
  )
}
