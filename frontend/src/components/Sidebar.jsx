import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/doctors', label: 'Manage Doctors', icon: '👨‍⚕️' },
  { to: '/admin/patients', label: 'Manage Patients', icon: '👥' },
  { to: '/admin/appointments', label: 'Appointments', icon: '📅' },
]

const doctorLinks = [
  { to: '/doctor', label: 'Dashboard', icon: '📊', end: true },
  { to: '/doctor/schedule', label: 'My Schedule', icon: '📋' },
  { to: '/doctor/appointments', label: 'Appointments', icon: '📅' },
  { to: '/doctor/records', label: 'Medical Records', icon: '📝' },
]

const patientLinks = [
  { to: '/patient', label: 'Dashboard', icon: '📊', end: true },
  { to: '/patient/doctors', label: 'Find Doctors', icon: '🔍' },
  { to: '/patient/book-appointment', label: 'Book Appointment', icon: '📅' },
  { to: '/patient/medical-records', label: 'My Records', icon: '📁' },
]

export default function Sidebar({ role }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const links = role === 'admin' ? adminLinks : role === 'doctor' ? doctorLinks : patientLinks

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">+</div>
        <div className="sidebar-brand-text">
          <h2>ClinicCare</h2>
          <p>{role} Portal</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section">
          <div className="sidebar-section-title">Main Menu</div>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end || false}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-link" onClick={handleLogout}>
          <span>🚪</span>
          <span>Logout</span>
        </div>
      </div>
    </aside>
  )
}