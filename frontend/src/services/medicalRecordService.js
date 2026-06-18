import api from './api'

const medicalRecordService = {
  getAllRecords: async () => {
    const response = await api.get('/api/medical-records')
    return response.data
  },

  getRecordsByPatient: async (patientId) => {
    const response = await api.get(`/api/medical-records?patient_id=${patientId}`)
    return response.data
  },

  getRecordsByDoctor: async (doctorId) => {
    const response = await api.get(`/api/medical-records?doctor_id=${doctorId}`)
    return response.data
  },

  getRecordById: async (id) => {
    const response = await api.get(`/api/medical-records/${id}`)
    return response.data
  },

  addRecord: async (recordData) => {
    const response = await api.post('/api/medical-records', recordData)
    return response.data
  },

  updateRecord: async (id, recordData) => {
    const response = await api.put(`/api/medical-records/${id}`, recordData)
    return response.data
  },
}

export default medicalRecordService