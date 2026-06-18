import api from './api'

const authService = {
  login: async (email, password, role) => {
    const response = await api.post('/api/auth/login', {
      email,
      password,
      role,
    })
    return response.data
  },

  register: async (userData) => {
    const response = await api.post('/api/auth/register', {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'patient',
    })
    return response.data
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getCurrentUser: async () => {
    const token = localStorage.getItem('token')
    if (!token) return null
    try {
      const response = await api.get('/api/auth/me')
      return response.data
    } catch (error) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      return null
    }
  },

  setToken: (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
  },

  getToken: () => {
    return localStorage.getItem('token')
  },

  getUser: () => {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  },
}

export default authService