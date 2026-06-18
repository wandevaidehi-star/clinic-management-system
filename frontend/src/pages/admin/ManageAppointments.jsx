import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function ManageAppointments() {
  const [appointments, setAppointments] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/api/admin/appointments')
      setAppointments(res.data)
    } catch (err) {
      console.error('Failed to fetch appointments')
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/api/admin/appointments/${id}/status`, { status })
      fetchAppointments()
    } catch (err) {
      alert('Failed to update status')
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
          <h1>Manage Appointments</h1>
          <p>View and manage all appointments</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Patient</th>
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
                    <td><strong>{apt.patient?.name || 'N/A'}</strong></td>
                    <td>{apt.doctor?.name || 'N/A'}</td>
                    <td>{apt.date}</td>
                    <td>{apt.time}</td>
                    <td>{apt.type}</td>
                    <td>
                      <span className={`badge badge-${apt.status === 'confirmed' ? 'success' : apt.status === 'pending' ? 'warning' : apt.status === 'completed' ? 'info' : 'danger'}`}>
                        {apt.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {apt.status === 'pending' && (
                          <>
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus(apt.id, 'confirmed')}>Confirm</button>
                            <button className="btn btn-danger btn-sm" onClick={() => updateStatus(apt.id, 'cancelled')}>Cancel</button>
                          </>
                        )}
                        {apt.status === 'confirmed' && (
                          <button className="btn btn-primary btn-sm" onClick={() => updateStatus(apt.id, 'completed')}>Complete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      <div className="empty-state">
                        <div className="empty-icon">📅</div>
                        <h3>No appointments found</h3>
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