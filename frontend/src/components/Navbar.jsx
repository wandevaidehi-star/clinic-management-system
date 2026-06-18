import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">+</span>
        <span>ClinicCare</span>
      </Link>
      <div className="navbar-links">
        <a href="/">Home</a>
        <a href="/#features">Features</a>
        <a href="/#about">About</a>
      </div>
      <div className="navbar-actions">
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to={`/${user.role}`} className="btn btn-primary btn-sm">
              Dashboard
            </Link>
            <button className="btn btn-secondary btn-sm" onClick={logout}>
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}