import { Navigate, Route, Routes } from 'react-router-dom'
import { HOME, useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'
import RequireRole from './layouts/RequireRole'
import Login from './pages/Login'
import PatientDashboard from './pages/patient/PatientDashboard'
import MedicalRecords from './pages/patient/MedicalRecords'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import PatientDetails from './pages/doctor/PatientDetails'
import AdminDashboard from './pages/admin/AdminDashboard'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<RequireRole role="patient"><AppLayout /></RequireRole>}>
        <Route path="/patient" element={<PatientDashboard />} />
        <Route path="/patient/records" element={<MedicalRecords />} />
      </Route>

      <Route element={<RequireRole role="doctor"><AppLayout /></RequireRole>}>
        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/doctor/patients/:patientId" element={<PatientDetails />} />
      </Route>

      <Route element={<RequireRole role="admin"><AppLayout /></RequireRole>}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}

// Unknown address: go to the signed-in user's dashboard, or to sign-in.
function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? HOME[user.role] : '/login'} replace />
}
