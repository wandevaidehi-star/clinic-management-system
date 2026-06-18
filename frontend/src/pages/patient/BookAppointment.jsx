import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

const TIME_SLOTS = [
  '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'
]

const APPOINTMENT_TYPES = ['Check-up', 'Consultation', 'Follow-up', 'Emergency']

export default function BookAppointment() {
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    doctor_id: '', date: '', time: '', type: '', notes: ''
  })
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDoctors()
  }, [])

  const fetchDoctors = async () => {
    setError('')
    try {
      const res = await api.get('/api/patient/doctors')
      setDoctors(res.data)
      if (!res.data || res.data.length === 0) {
        setError('No doctors are currently available.')
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Failed to fetch doctors'
      console.error('BookAppointment fetchDoctors error:', err)
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const nextStep = () => {
    if (step === 1 && !formData.doctor_id) {
      return // block Next until a doctor is selected
    }
    setStep(prev => Math.min(prev + 1, 4))
  }
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1))

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Only convert empty string to null for the optional field (notes)
    const payload = {
      ...formData,
      notes: formData.notes === '' ? null : formData.notes,
    }
    try {
      await api.post('/api/patient/appointments', payload)
      setSuccess(true)
      setTimeout(() => navigate('/patient'), 2000)
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to book appointment')
    }
  }

  if (success) {
    return (
      <div className="page-content">
        <div className="empty-state" style={{ padding: '80px 24px' }}>
          <div className="empty-icon" style={{ fontSize: '64px' }}>✅</div>
          <h3>Appointment Booked Successfully!</h3>
          <p>You will be redirected to your dashboard shortly.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="page-content">
        <div className="page-header">
          <h1>Book Appointment</h1>
        </div>
        <div className="loading">
          <div className="loading-spinner"></div>
          <p style={{ marginTop: '16px', color: 'var(--gray-500)' }}>Loading doctors...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Book Appointment</h1>
          <p>Schedule a new appointment with your preferred doctor</p>
        </div>
      </div>

      <div style={{
        display: 'flex', gap: '8px', marginBottom: '32px', alignItems: 'center'
      }}>
        {['Select Doctor', 'Choose Date & Time', 'Appointment Type', 'Confirm'].map((label, i) => (
          <div key={i} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: step > i + 1 ? 'var(--success)' : step === i + 1 ? 'var(--primary)' : 'var(--gray-200)',
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '14px', fontWeight: 600, margin: '0 auto 8px'
            }}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <div style={{
              fontSize: '12px', color: step === i + 1 ? 'var(--primary)' : 'var(--gray-500)',
              fontWeight: step === i + 1 ? 600 : 400
            }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ maxWidth: '700px', margin: '0 auto' }}>
        <div className="card-header">
          <h3>Step {step} of 4</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="form-group">
                <label className="form-label">Select Doctor</label>
                {doctors.length === 0 ? (
                  <p style={{ color: 'var(--gray-500)', padding: '12px 0', textAlign: 'center' }}>
                    No doctors are available. Please contact the clinic administrator.
                  </p>
                ) : (
                  <select name="doctor_id" className="form-select" value={formData.doctor_id} onChange={handleChange} required>
                    <option value="">Choose a doctor</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.user?.name || 'Unknown'} — {d.specialty}
                      </option>
                    ))}
                  </select>
                )}
                {error && (
                  <p style={{ color: 'var(--danger, #e74c3c)', fontSize: '13px', marginTop: '8px' }}>{error}</p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" name="date" className="form-input" value={formData.date} onChange={handleChange} required
                    min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <select name="time" className="form-select" value={formData.time} onChange={handleChange} required>
                    <option value="">Select time</option>
                    {TIME_SLOTS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {step === 3 && (
              <>
                <div className="form-group">
                  <label className="form-label">Appointment Type</label>
                  <select name="type" className="form-select" value={formData.type} onChange={handleChange} required>
                    <option value="">Select type</option>
                    {APPOINTMENT_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes / Reason for Visit</label>
                  <textarea name="notes" className="form-textarea" value={formData.notes} onChange={handleChange}
                    placeholder="Describe your symptoms or reason for the appointment..." />
                </div>
              </>
            )}

            {step === 4 && (
              <div>
                <h4 style={{ marginBottom: '16px' }}>Appointment Summary</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ color: 'var(--gray-500)' }}>Doctor</span>
                    <strong>{doctors.find(d => d.id === parseInt(formData.doctor_id))?.user?.name || 'N/A'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ color: 'var(--gray-500)' }}>Date</span>
                    <strong>{formData.date}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ color: 'var(--gray-500)' }}>Time</span>
                    <strong>{formData.time}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ color: 'var(--gray-500)' }}>Type</span>
                    <strong>{formData.type}</strong>
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
              {step > 1 ? (
                <button type="button" className="btn btn-secondary" onClick={prevStep}>Previous</button>
              ) : <div></div>}
              {step < 4 ? (
                <button type="button" className="btn btn-primary" onClick={nextStep}>Next</button>
              ) : (
                <button type="submit" className="btn btn-success">Confirm Booking</button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}