import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [specialty, setSpecialty] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDoctors()
  }, [])

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/api/patient/doctors')
      setDoctors(res.data)
    } catch (err) {
      console.error('Failed to fetch doctors')
    } finally {
      setLoading(false)
    }
  }

  const specialties = [...new Set(doctors.map(d => d.specialty))]

  const filtered = doctors.filter(d => {
    if (!specialty) return true
    return d.specialty === specialty
  })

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
          <h1>Find Doctors</h1>
          <p>Browse our network of experienced healthcare professionals</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '32px' }}>
        <div className="card-body">
          <div className="form-row">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <select className="form-select" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                <option value="">All Specialties</option>
                {specialties.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filtered.map(doctor => (
          <div className="doctor-card" key={doctor.id}>
            <div className="doctor-avatar">👨‍⚕️</div>
            <div className="doctor-info" style={{ flex: 1 }}>
              <h3>{doctor.user?.name || 'Dr. Unknown'}</h3>
              <div className="specialty">{doctor.specialty}</div>
              <div className="details">
                <p>📧 {doctor.user?.email || 'N/A'}</p>
                <p>⭐ {doctor.experience || 'N/A'} experience</p>
                <p>⭐ {doctor.rating || 0} / 5 rating</p>
                <p>👥 {doctor.patients_count || 0} patients</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end', justifyContent: 'center' }}>
              <span className={`badge ${doctor.is_available ? 'badge-success' : 'badge-danger'}`}>
                {doctor.is_available ? 'Available' : 'Unavailable'}
              </span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No doctors found</h3>
            <p>Try adjusting your filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}