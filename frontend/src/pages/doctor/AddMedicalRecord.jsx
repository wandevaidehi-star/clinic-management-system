import { useState, useEffect } from 'react'
import api from '../../services/api'

export default function AddMedicalRecord() {
  const [records, setRecords] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    patient_id: '', diagnosis: '', prescription: '', notes: '', tests: '', follow_up_date: ''
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecords()
  }, [])

  const fetchRecords = async () => {
    try {
      const res = await api.get('/api/doctor/records')
      setRecords(res.data)
    } catch (err) {
      console.error('Failed to fetch records')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Convert empty strings to null only for optional fields (prescription, notes, tests, follow_up_date)
    const payload = {
      ...formData,
      prescription: formData.prescription === '' ? null : formData.prescription,
      notes: formData.notes === '' ? null : formData.notes,
      tests: formData.tests === '' ? null : formData.tests,
      follow_up_date: formData.follow_up_date === '' ? null : formData.follow_up_date,
    }
    try {
      await api.post('/api/doctor/records', payload)
      setShowForm(false)
      setFormData({ patient_id: '', diagnosis: '', prescription: '', notes: '', tests: '', follow_up_date: '' })
      fetchRecords()
    } catch (err) {
      alert('Failed to add record')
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
          <p>Add and manage patient medical records</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Record'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '32px' }}>
          <div className="card-header">
            <h3>Add New Medical Record</h3>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Patient ID</label>
                  <input type="number" name="patient_id" className="form-input"
                    value={formData.patient_id} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Follow-up Date</label>
                  <input type="date" name="follow_up_date" className="form-input"
                    value={formData.follow_up_date} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Diagnosis</label>
                <input type="text" name="diagnosis" className="form-input"
                  value={formData.diagnosis} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Prescription</label>
                <textarea name="prescription" className="form-textarea"
                  value={formData.prescription} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea name="notes" className="form-textarea"
                  value={formData.notes} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Tests (comma separated)</label>
                <input type="text" name="tests" className="form-input"
                  value={formData.tests} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary">Save Record</button>
            </form>
          </div>
        </div>
      )}

      <div className="cards-grid">
        {records.map(record => (
          <div className="card" key={record.id}>
            <div className="card-header">
              <div>
                <h3>Patient #{record.patient_id}</h3>
                <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{record.created_at}</span>
              </div>
            </div>
            <div className="card-body">
              <div style={{ marginBottom: '12px' }}>
                <strong style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Diagnosis</strong>
                <p style={{ fontSize: '14px', marginTop: '4px' }}>{record.diagnosis}</p>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <strong style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Prescription</strong>
                <p style={{ fontSize: '14px', marginTop: '4px' }}>{record.prescription}</p>
              </div>
              <div>
                <strong style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Notes</strong>
                <p style={{ fontSize: '14px', marginTop: '4px', color: 'var(--gray-600)' }}>{record.notes}</p>
              </div>
            </div>
          </div>
        ))}
        {records.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-icon">📝</div>
            <h3>No records found</h3>
          </div>
        )}
      </div>
    </div>
  )
}