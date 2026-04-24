import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'
import { connectSocket, disconnectSocket } from '../utils/socket'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('aura_token')
    if (token) {
      api.get('/auth/me')
        .then(res => { setUser(res.data.user); connectSocket(res.data.user._id) })
        .catch(() => localStorage.removeItem('aura_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password })
    localStorage.setItem('aura_token', res.data.token)
    setUser(res.data.user)
    connectSocket(res.data.user._id)
    return res.data.user
  }

  const register = async (data) => {
    const res = await api.post('/auth/register', data)
    localStorage.setItem('aura_token', res.data.token)
    setUser(res.data.user)
    connectSocket(res.data.user._id)
    return res.data.user
  }

  const logout = () => {
    localStorage.removeItem('aura_token')
    disconnectSocket()
    setUser(null)
  }

  const updateUser = (updated) => setUser(prev => ({ ...prev, ...updated }))

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
