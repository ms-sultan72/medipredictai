import { useState } from 'react'
import { ArrowRight, KeyRound, Lock, Mail, TriangleAlert } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { HOME, useAuth } from '../context/AuthContext'
import BrandPanel from '../components/login/BrandPanel'
import RoleCards, { ROLES } from '../components/login/RoleCards'
import Button from '../components/ui/Button'
import { DEMO_ACCOUNTS } from '../services/authService'

const demoFor = (role) => DEMO_ACCOUNTS.find((a) => a.role === role)

// Screen 1 — sign-in. The chosen role decides which dashboard opens.
// Choosing a role card fills in that role's demo account.
export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('patient')
  const [email, setEmail] = useState(demoFor('patient').email)
  const [password, setPassword] = useState(demoFor('patient').password)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [flashKey, setFlashKey] = useState(0)

  if (user) return <Navigate to={HOME[user.role]} replace />

  const current = ROLES.find((r) => r.id === role)

  function chooseRole(id) {
    setRole(id)
    setEmail(demoFor(id).email)
    setPassword(demoFor(id).password)
    setError('')
    setFlashKey((k) => k + 1)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const account = await login(role, email, password)
      navigate(HOME[account.role], { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-full lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <BrandPanel />

      <div className="grid place-items-center bg-card px-5 py-8">
        <form onSubmit={handleSubmit} noValidate className="grid w-full max-w-[420px] gap-5">
          <div>
            <h2 className="text-[28px] leading-tight font-bold tracking-tight text-mustard-ink">Welcome to MediPredict</h2>
            <p key={role} className="mt-1.5 animate-fadeup text-muted">{current.welcome}</p>
          </div>

          <div className="grid gap-1.5 text-sm font-medium">
            I am a
            <RoleCards value={role} onChange={chooseRole} />
          </div>

          <Field id="email" label="Email" icon={Mail} flashKey={flashKey}>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
              className="min-h-11 flex-1 bg-transparent text-base text-ink outline-none"
            />
          </Field>

          <Field id="password" label="Password" icon={Lock} flashKey={flashKey}>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
              className="min-h-11 flex-1 bg-transparent text-base text-ink outline-none"
            />
          </Field>

          <Button type="submit" icon={ArrowRight} disabled={busy} id="login-button">
            {busy ? 'Signing in…' : `Sign in as ${current.title}`}
          </Button>

          {error && (
            <p role="alert" id="login-error" className="flex gap-2.5 rounded-xl bg-bad-bg px-3.5 py-3 text-sm text-ink">
              <TriangleAlert className="mt-0.5 size-5 flex-none text-bad" aria-hidden />
              {error}
            </p>
          )}

          <details className="rounded-xl border border-line px-3.5 py-2 text-sm" id="demo-accounts">
            <summary className="flex min-h-9 cursor-pointer items-center gap-2 font-medium text-brand">
              <KeyRound className="size-4" aria-hidden />
              Demo accounts
            </summary>
            <table className="mt-1 mb-1.5 w-full text-left text-[13px]">
              <tbody>
                {DEMO_ACCOUNTS.map((a) => (
                  <tr key={a.role} className="border-t border-line">
                    <th className="py-1.5 pr-2 font-semibold">{a.label}</th>
                    <td className="py-1.5 pr-2 break-all text-muted">{a.email}</td>
                    <td className="py-1.5 font-mono text-muted">{a.password}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </form>
      </div>
    </div>
  )
}

function Field({ id, label, icon: Icon, flashKey = 0, children }) {
  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-medium">
      {label}
      <span key={flashKey} className={`flex min-h-12 items-center gap-2.5 rounded-xl border border-line bg-card px-3.5 text-muted focus-within:border-mustard ${flashKey ? 'animate-flash' : ''}`}>
        <Icon className="size-5 flex-none" strokeWidth={1.9} aria-hidden />
        {children}
      </span>
    </label>
  )
}
