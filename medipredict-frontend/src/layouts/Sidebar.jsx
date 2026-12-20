import { FileText, LayoutDashboard, LogOut } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/ui/Logo'
import Avatar from '../components/ui/Avatar'

// Navigation for each role (the brief asks for a short menu per portal).
const NAV = {
  patient: [
    { to: '/patient', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/patient/records', label: 'Medical Records', short: 'Records', icon: FileText },
  ],
  doctor: [{ to: '/doctor', label: 'Dashboard', icon: LayoutDashboard }],
  admin: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
}

const baseClass = 'flex min-h-11 flex-none items-center gap-3 rounded-xl px-3 text-[15px] lg:w-full'
const itemClass = `${baseClass} font-medium text-muted hover:bg-page hover:text-ink`
const activeClass = `${baseClass} bg-soft font-semibold text-brand shadow-[inset_3px_0_0_var(--color-mustard)]`

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside
      aria-label={`${user.role} navigation`}
      className="sticky top-0 z-10 flex items-center gap-1.5 overflow-x-auto border-b border-line bg-card px-3 py-2 lg:h-dvh lg:flex-col lg:items-stretch lg:overflow-visible lg:border-r lg:border-b-0 lg:px-4 lg:py-6"
    >
      <div className="flex-none pr-2 lg:px-2 lg:pb-6">
        <Logo compact />
      </div>

      {NAV[user.role].map(({ to, label, short, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? activeClass : itemClass)}>
          <Icon className="size-5 flex-none" strokeWidth={1.9} aria-hidden />
          {short ? (
            <>
              <span className="lg:hidden">{short}</span>
              <span className="hidden lg:inline">{label}</span>
            </>
          ) : (
            label
          )}
        </NavLink>
      ))}

      <div className="hidden flex-1 lg:block" />

      <div className="hidden items-center gap-3 border-t border-line px-2 py-3.5 lg:flex">
        <Avatar initials={user.initials} />
        <div>
          <p className="font-semibold">{user.name}</p>
          <p className="text-[13px] text-muted">{user.subtitle}</p>
        </div>
      </div>

      <button type="button" onClick={handleLogout} aria-label="Logout" className={itemClass}>
        <LogOut className="size-5 flex-none" strokeWidth={1.9} aria-hidden />
        <span className="hidden sm:inline">Logout</span>
      </button>
    </aside>
  )
}
