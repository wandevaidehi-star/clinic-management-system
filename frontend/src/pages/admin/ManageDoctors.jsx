import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDoctors()
  }, [])

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/api/admin/doctors')
      setDoctors(res.data)
    } catch (err) {
      console.error('Failed to fetch doctors')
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

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Manage Doctors</h1>
          <p>View and manage all doctors in the system</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Specialty</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Experience</th>
                  <th>Rating</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doc) => (
                  <tr key={doc.id}>
                    <td><strong>{doc.user?.name || 'N/A'}</strong></td>
                    <td>{doc.specialty}</td>
                    <td>{doc.user?.email || 'N/A'}</td>
                    <td>{doc.user?.phone || 'N/A'}</td>
                    <td>{doc.experience || 'N/A'}</td>
                    <td>{doc.rating || 0} / 5</td>
                    <td>
                      <span className={`badge ${doc.is_available ? 'badge-success' : 'badge-danger'}`}>
                        {doc.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                  </tr>
                ))}
                {doctors.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      <div className="empty-state">
                        <div className="empty-icon">👨‍⚕️</div>
                        <h3>No doctors found</h3>
                        <p>Doctors will appear here once registered.</p>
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