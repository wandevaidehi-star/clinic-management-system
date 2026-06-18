import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageDoctors from './pages/admin/ManageDoctors'
import ManagePatients from './pages/admin/ManagePatients'
import ManageAppointments from './pages/admin/ManageAppointments'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import DoctorAppointments from './pages/doctor/DoctorAppointments'
import DoctorSchedule from './pages/doctor/DoctorSchedule'
import AddMedicalRecord from './pages/doctor/AddMedicalRecord'
import PatientDashboard from './pages/patient/PatientDashboard'
import Doctors from './pages/patient/Doctors'
import BookAppointment from './pages/patient/BookAppointment'
import MedicalRecords from './pages/patient/MedicalRecords'
import MyAppointments from './pages/patient/MyAppointments'

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={
        <>
          <Navbar />
          <Home />
          <Footer />
        </>
      } />
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={`/${user.role}`} /> : <Register />} />

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedRoute role="admin">
          <div className="app-layout">
            <Sidebar role="admin" />
            <div className="main-content">
              <AdminDashboard />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/admin/doctors" element={
        <ProtectedRoute role="admin">
          <div className="app-layout">
            <Sidebar role="admin" />
            <div className="main-content">
              <ManageDoctors />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/admin/patients" element={
        <ProtectedRoute role="admin">
          <div className="app-layout">
            <Sidebar role="admin" />
            <div className="main-content">
              <ManagePatients />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/admin/appointments" element={
        <ProtectedRoute role="admin">
          <div className="app-layout">
            <Sidebar role="admin" />
            <div className="main-content">
              <ManageAppointments />
            </div>
          </div>
        </ProtectedRoute>
      } />

      {/* Doctor routes */}
      <Route path="/doctor" element={
        <ProtectedRoute role="doctor">
          <div className="app-layout">
            <Sidebar role="doctor" />
            <div className="main-content">
              <DoctorDashboard />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/doctor/schedule" element={
        <ProtectedRoute role="doctor">
          <div className="app-layout">
            <Sidebar role="doctor" />
            <div className="main-content">
              <DoctorSchedule />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/doctor/appointments" element={
        <ProtectedRoute role="doctor">
          <div className="app-layout">
            <Sidebar role="doctor" />
            <div className="main-content">
              <DoctorAppointments />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/doctor/records" element={
        <ProtectedRoute role="doctor">
          <div className="app-layout">
            <Sidebar role="doctor" />
            <div className="main-content">
              <AddMedicalRecord />
            </div>
          </div>
        </ProtectedRoute>
      } />

      {/* Patient routes */}
      <Route path="/patient" element={
        <ProtectedRoute role="patient">
          <div className="app-layout">
            <Sidebar role="patient" />
            <div className="main-content">
              <PatientDashboard />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/patient/doctors" element={
        <ProtectedRoute role="patient">
          <div className="app-layout">
            <Sidebar role="patient" />
            <div className="main-content">
              <Doctors />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/patient/book-appointment" element={
        <ProtectedRoute role="patient">
          <div className="app-layout">
            <Sidebar role="patient" />
            <div className="main-content">
              <BookAppointment />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/patient/my-appointments" element={
        <ProtectedRoute role="patient">
          <div className="app-layout">
            <Sidebar role="patient" />
            <div className="main-content">
              <MyAppointments />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/patient/medical-records" element={
        <ProtectedRoute role="patient">
          <div className="app-layout">
            <Sidebar role="patient" />
            <div className="main-content">
              <MedicalRecords />
            </div>
          </div>
        </ProtectedRoute>
      } />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

export default App