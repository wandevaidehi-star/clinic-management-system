import api from './api'

const doctorService = {
  getAllDoctors: async () => {
    const response = await api.get('/api/admin/doctors')
    return response.data
  },

  getDoctorById: async (id) => {
    const response = await api.get(`/api/admin/doctors/${id}`)
    return response.data
  },

  getDoctorsBySpecialty: async (specialty) => {
    const response = await api.get(`/api/admin/doctors?specialty=${specialty}`)
    return response.data
  },

  createDoctor: async (doctorData) => {
    const response = await api.post('/api/admin/doctors', doctorData)
    return response.data
  },

  updateDoctor: async (id, doctorData) => {
    const response = await api.put(`/api/admin/doctors/${id}`, doctorData)
    return response.data
  },

  deleteDoctor: async (id) => {
    const response = await api.delete(`/api/admin/doctors/${id}`)
    return response.data
  },
}

export default doctorService