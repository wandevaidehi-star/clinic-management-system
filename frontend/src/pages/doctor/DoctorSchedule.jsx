import { useState, useEffect } from 'react'
import api from '../../services/api'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00'
]

export default function DoctorSchedule() {
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(null)

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    try {
      const res = await api.get('/api/doctor/schedule')
      setSchedule(res.data)
    } catch (err) {
      console.error('Failed to fetch schedule')
    } finally {
      setLoading(false)
    }
  }

  const addSlot = async (day, time) => {
    // Parse time and add 1 hour for end_time
    const [hours, minutes] = time.split(':').map(Number)
    const endHour = hours + 1
    const endTime = `${String(endHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
    try {
      await api.post('/api/doctor/schedule', { day_of_week: DAYS.indexOf(day), start_time: time, end_time: endTime, is_available: true })
      fetchSchedule()
    } catch (err) {
      alert('Failed to add slot')
    }
  }

  const removeSlot = async (slotId) => {
    try {
      await api.delete(`/api/doctor/schedule/${slotId}`)
      fetchSchedule()
    } catch (err) {
      alert('Failed to remove slot')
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
          <h1>My Schedule</h1>
          <p>Manage your weekly availability</p>
        </div>
      </div>

      <div className="cards-grid">
        {DAYS.map((day) => {
          const daySlots = schedule.filter(s => s.day_of_week === DAYS.indexOf(day))
          return (
            <div className="card" key={day}>
              <div className="card-header" style={{ cursor: 'pointer' }}
                onClick={() => setSelectedDay(selectedDay === day ? null : day)}>
                <h3>{day}</h3>
                <span className="badge badge-info">{daySlots.length} slots</span>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {TIME_SLOTS.map(time => {
                    const slot = daySlots.find(s => s.start_time === time || s.start_time.startsWith(time))
                    const isAvailable = !!slot
                    return (
                      <div key={time} style={{
                        padding: '6px 10px', borderRadius: 'var(--radius-sm)',
                        fontSize: '12px', fontWeight: 500,
                        background: isAvailable ? '#d1fae5' : '#fee2e2',
                        color: isAvailable ? '#065f46' : '#991b1b',
                        cursor: 'pointer',
                        border: selectedDay === day ? '2px solid var(--primary)' : '2px solid transparent',
                        opacity: selectedDay === day ? 1 : isAvailable ? 1 : 0.5,
                      }}
                        onClick={() => {
                          if (selectedDay === day) {
                            if (isAvailable) removeSlot(slot.id)
                            else addSlot(day, time)
                          }
                        }}
                      >
                        {time} {isAvailable ? '✓' : '✗'}
                      </div>
                    )
                  })}
                </div>
                {selectedDay === day && (
                  <p style={{ marginTop: '10px', fontSize: '12px', color: 'var(--gray-500)' }}>
                    Click slots to toggle availability
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}