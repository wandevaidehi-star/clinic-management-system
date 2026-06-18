import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function MedicalRecords() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecords()
  }, [])

  const fetchRecords = async () => {
    try {
      const res = await api.get('/api/patient/records')
      setRecords(res.data)
    } catch (err) {
      console.error('Failed to fetch records')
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
          <h1>Medical Records</h1>
          <p>View your complete medical history</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📝</div>
          <div className="stat-info">
            <h3>{records.length}</h3>
            <p>Total Records</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">👨‍⚕️</div>
          <div className="stat-info">
            <h3>{new Set(records.map(r => r.doctor_id)).size}</h3>
            <p>Doctors Consulted</p>
          </div>
        </div>
      </div>

      {records.length > 0 ? (
        <div className="cards-grid">
          {records.map(record => (
            <div className="card" key={record.id}>
              <div className="card-header">
                <div>
                  <h3>Dr. {record.doctor?.user?.name || 'Unknown'}</h3>
                  <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{record.doctor?.specialty || 'N/A'}</span>
                </div>
                <span className="badge badge-info">{record.created_at?.split('T')[0] || 'N/A'}</span>
              </div>
              <div className="card-body">
                <div style={{ marginBottom: '16px' }}>
                  <strong style={{ fontSize: '13px', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Diagnosis</strong>
                  <p style={{ fontSize: '15px', marginTop: '4px', fontWeight: 500 }}>{record.diagnosis}</p>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <strong style={{ fontSize: '13px', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Prescription</strong>
                  <p style={{ fontSize: '14px', marginTop: '4px' }}>{record.prescription}</p>
                </div>
                <div>
                  <strong style={{ fontSize: '13px', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notes</strong>
                  <p style={{ fontSize: '14px', marginTop: '4px', color: 'var(--gray-600)', lineHeight: '1.6' }}>{record.notes}</p>
                </div>
                {record.follow_up_date && (
                  <div style={{
                    marginTop: '12px', padding: '12px', background: '#fef3c7',
                    borderRadius: 'var(--radius-sm)', fontSize: '14px', color: '#92400e'
                  }}>
                    📅 Follow-up: <strong>{record.follow_up_date}</strong>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h3>No Medical Records</h3>
          <p>Your medical records will appear here after your appointments.</p>
        </div>
      )}
    </div>
  )
}