import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

// Sidebar + page area shared by every signed-in screen.
export default function AppLayout() {
  return (
    <div className="min-h-full lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <Sidebar />
      <main className="grid w-full max-w-[1240px] content-start gap-6 p-4 sm:p-6 lg:p-9">
        <Outlet />
      </main>
    </div>
  )
}
