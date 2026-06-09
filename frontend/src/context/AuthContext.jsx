import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token')

    const userGuardado =
      localStorage.getItem('usuario') ||
      sessionStorage.getItem('usuario')

    if (token && userGuardado) {
      setUsuario(JSON.parse(userGuardado))
    }

    setCargando(false)
  }, [])

  const login = async (correo, contrasena, recordar = false) => {
    const { data } = await api.post('/auth/login', {
      correo,
      contrasena
    })

    if (data.exito) {
      if (recordar) {
        localStorage.setItem('token', data.token)
        localStorage.setItem(
          'usuario',
          JSON.stringify(data.usuario)
        )
      } else {
        sessionStorage.setItem('token', data.token)
        sessionStorage.setItem(
          'usuario',
          JSON.stringify(data.usuario)
        )
      }

      setUsuario(data.usuario)

      return data.usuario
    }

    throw new Error('Error de autenticación')
  }

  const registro = async (datos) => {
    const { data } = await api.post('/auth/registro', datos)

    if (data.exito) {
      localStorage.setItem('token', data.token)

      localStorage.setItem(
        'usuario',
        JSON.stringify(data.usuario)
      )

      setUsuario(data.usuario)

      return data.usuario
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')

    sessionStorage.removeItem('token')
    sessionStorage.removeItem('usuario')

    setUsuario(null)
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargando,
        login,
        registro,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)