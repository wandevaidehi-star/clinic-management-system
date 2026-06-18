import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/api/patient/appointments')
      setAppointments(res.data)
    } catch (err) {
      console.error('Failed to fetch appointments')
    } finally {
      setLoading(false)
    }
  }

  const cancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return
    try {
      await api.put(`/api/patient/appointments/${id}/cancel`)
      fetchAppointments()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to cancel appointment')
    }
  }

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter)

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p>View and manage your appointments</p>
        </div>
        <Link to="/patient/book-appointment" className="btn btn-primary">
          Book New Appointment
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(apt => (
                  <tr key={apt.id}>
                    <td><strong>{apt.doctor?.name || 'N/A'}</strong></td>
                    <td>{apt.date}</td>
                    <td>{apt.time}</td>
                    <td>{apt.type}</td>
                    <td>
                      <span className={`badge badge-${apt.status === 'confirmed' ? 'success' : apt.status === 'pending' ? 'warning' : apt.status === 'completed' ? 'info' : 'danger'}`}>
                        {apt.status}
                      </span>
                    </td>
                    <td>
                      {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                        <button className="btn btn-danger btn-sm" onClick={() => cancelAppointment(apt.id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty-state">
                        <div className="empty-icon">📅</div>
                        <h3>No appointments found</h3>
                        <Link to="/patient/book-appointment" className="btn btn-primary">Book Appointment</Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}