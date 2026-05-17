import axios from 'axios'

console.log('API URL:', import.meta.env.VITE_API_URL)

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
})

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token')

  if (token) {
    req.headers.Authorization = `Bearer ${token}`
  }

  return req
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
    })

    if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK' || error.message.includes('Network')) {
      error.message = 'Network Error - Backend server is not running. Please start it on http://localhost:5000'
    } else if (!error.response) {
      error.message = 'Unable to connect to backend. Make sure it\'s running on http://localhost:5000'
    }
    return Promise.reject(error)
  }
)

export default API