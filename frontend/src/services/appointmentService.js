import api from './api'

export const getAppointments = async (statusFilter = null) => {
  const params = statusFilter ? { status_filter: statusFilter } : {}
  const res = await api.get('/api/appointments', { params })
  return res.data
}

export const getAppointment = async (id) => {
  const res = await api.get(`/api/appointments/${id}`)
  return res.data
}

export const updateAppointment = async (id, data) => {
  const res = await api.put(`/api/appointments/${id}`, data)
  return res.data
}

export const deleteAppointment = async (id) => {
  await api.delete(`/api/appointments/${id}`)
}

export const getTodaysAppointments = async () => {
  const res = await api.get('/api/appointments/today')
  return res.data
}