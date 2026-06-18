import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/api/admin/dashboard')
      setStats(res.data)
    } catch (err) {
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  if (error) {
    return <div className="page-content"><p style={{ color: 'var(--danger)' }}>{error}</p></div>
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Overview of the clinic management system</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">👨‍⚕️</div>
          <div className="stat-info">
            <h3>{stats?.total_doctors || 0}</h3>
            <p>Total Doctors</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">👥</div>
          <div className="stat-info">
            <h3>{stats?.total_patients || 0}</h3>
            <p>Total Patients</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📅</div>
          <div className="stat-info">
            <h3>{stats?.total_appointments || 0}</h3>
            <p>Total Appointments</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">📋</div>
          <div className="stat-info">
            <h3>{stats?.todays_appointments || 0}</h3>
            <p>Today's Appointments</p>
          </div>
        </div>
      </div>
    </div>
  )
}