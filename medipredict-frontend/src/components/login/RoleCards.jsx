import { Check, Shield, Stethoscope, User } from 'lucide-react'

export const ROLES = [
  {
    id: 'patient',
    title: 'Patient',
    hint: 'My records and health risk',
    welcome: 'See your records from both hospitals and check your health risk.',
    icon: User,
  },
  {
    id: 'doctor',
    title: 'Doctor',
    hint: 'My patients and their results',
    welcome: 'Find your patients and review their records and risk results.',
    icon: Stethoscope,
  },
  {
    id: 'admin',
    title: 'Admin',
    hint: 'Users and hospitals',
    welcome: 'View users and the hospitals connected to MediPredict.',
    icon: Shield,
  },
]

// Three selectable role cards (radio buttons underneath, so keyboard and screen readers work).
export default function RoleCards({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="I am a" className="grid grid-cols-3 gap-2.5">
      {ROLES.map(({ id, title, hint, icon: Icon }) => {
        const on = id === value
        return (
          <label
            key={id}
            className={`group relative grid cursor-pointer content-start justify-items-center gap-1.5 rounded-2xl border-[1.5px] bg-card px-2 pt-4 pb-3.5 text-center transition hover:-translate-y-[3px] hover:shadow-card has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-mustard ${
              on ? '-translate-y-[3px] border-mustard shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-mustard)_22%,transparent),var(--shadow-card)]' : 'border-line hover:border-mustard/60'
            }`}
          >
            <input type="radio" name="role" id={`role-${id}`} value={id} checked={on} onChange={() => onChange(id)} className="absolute inset-0 m-0 cursor-pointer opacity-0" />
            <span
              className={`absolute top-2 right-2 grid size-[22px] place-items-center rounded-full bg-mustard text-navy transition-transform duration-300 ${on ? 'scale-100' : 'scale-0'}`}
              aria-hidden
            >
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            <span
              className={`grid size-[50px] place-items-center rounded-full transition duration-300 group-hover:-rotate-[8deg] group-hover:scale-105 ${
                on ? 'animate-pop bg-navy text-mustard-bright' : 'bg-soft text-brand'
              }`}
            >
              <Icon className="size-5" strokeWidth={1.9} aria-hidden />
            </span>
            <b className="text-[15px] font-semibold">{title}</b>
            <span className="hidden text-[13px] leading-snug text-muted min-[400px]:block">{hint}</span>
          </label>
        )
      })}
    </div>
  )
}
